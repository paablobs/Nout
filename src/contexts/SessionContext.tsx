import {
  createContext,
  use,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { flushSync } from "react-dom";
import {
  deleteUser,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import {
  clearIndexedDbPersistence,
  terminate,
  waitForPendingWrites,
} from "firebase/firestore";
import {
  auth,
  reauthenticateWithGoogle,
  signInWithGoogle,
} from "../config/auth";
import { db, firebaseEnabled } from "../config/firebase";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { deleteUserData } from "../repositories/cloud/deleteUserData";
import { clearLocalData } from "../utils/clearLocalData";
import { useReportError } from "./ErrorContext";

interface SessionContextValue {
  user: User | null;
  loading: boolean;
  firebaseEnabled: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  accountDeletion: "here" | "elsewhere" | null;
  deleteAccount: () => Promise<void>;
  dismissAccountDeletion: () => void;
}

// Holds the uid being deleted so other tabs stop syncing too.
const ACCOUNT_DELETION_KEY = "accountDeletion";
const deletedMark = (uid: string) => `deleted:${uid}`;

const SessionContext = createContext<SessionContextValue | null>(null);

const initialLoading = (): boolean => {
  if (!auth || !firebaseEnabled) return false;
  return true;
};

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : "unknown error";

export const SessionProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(initialLoading);
  const reportError = useReportError();
  const [deletingHere, setDeletingHere] = useState(false);
  const [deletingUid, setDeletingUid] = useLocalStorage<string | null>(
    ACCOUNT_DELETION_KEY,
    null,
  );
  const accountDeletion = deletingHere
    ? "here"
    : user &&
        (deletingUid === user.uid || deletingUid === deletedMark(user.uid))
      ? "elsewhere"
      : null;
  const deletedElsewhere = user && deletingUid === deletedMark(user.uid);

  // Another tab finished deleting this account. Firebase doesn't always carry
  // that sign-out across tabs, so sign out here too.
  useEffect(() => {
    if (auth && deletedElsewhere) void signOut(auth);
  }, [deletedElsewhere]);

  useEffect(() => {
    if (!auth || !firebaseEnabled) return;

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    void getRedirectResult(auth).catch((error) => {
      reportError(`Sign-in failed: ${describeError(error)}`);
    });

    return unsubscribe;
  }, [reportError]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      loading,
      firebaseEnabled,
      signIn: async () => {
        if (!firebaseEnabled) return;
        setLoading(true);
        try {
          await signInWithGoogle();
        } catch (error) {
          reportError(`Sign-in failed: ${describeError(error)}`);
        } finally {
          setLoading(false);
        }
      },
      signOut: async () => {
        if (!auth) return;
        setLoading(true);
        try {
          await signOut(auth);
        } finally {
          setLoading(false);
        }
      },
      accountDeletion,
      dismissAccountDeletion: () => setDeletingUid(null),
      deleteAccount: async () => {
        const current = auth?.currentUser;
        const cloudDb = db;
        if (!current || !cloudDb) return;
        if (!navigator.onLine) {
          reportError("Connect to the internet to delete your account");
          return;
        }
        try {
          await reauthenticateWithGoogle(current);
        } catch (error) {
          reportError(`Account not deleted: ${describeError(error)}`);
          return;
        }

        setDeletingUid(current.uid);
        // The app has to be unmounted (flushing pending saves) before any
        // data is removed.
        flushSync(() => setDeletingHere(true));
        try {
          await waitForPendingWrites(cloudDb);
          await deleteUserData(cloudDb, current.uid);
          await deleteUser(current);
        } catch (error) {
          console.error("Failed to delete account", error);
          reportError("Could not delete your account. Please try again.");
          setDeletingHere(false);
          setDeletingUid(null);
          return;
        }

        clearLocalData();
        // Stays in storage: it tells the other tabs to sign out.
        setDeletingUid(deletedMark(current.uid));
        try {
          await terminate(cloudDb);
          await clearIndexedDbPersistence(cloudDb);
        } catch (error) {
          // Another open tab keeps the offline cache in use.
          console.warn("Could not clear the offline cache", error);
        }
        window.location.reload();
      },
    }),
    [user, loading, reportError, accountDeletion, setDeletingUid],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
};

export const useSession = () => {
  const context = use(SessionContext);

  if (!context) {
    throw new Error("useSession must be used inside SessionProvider");
  }

  return context;
};
