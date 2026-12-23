import {
  collection,
  deleteDoc,
  doc,
  type Firestore,
  getDocsFromServer,
} from "firebase/firestore";
import { commitInBatches } from "./firestoreBatch";

// A save queued just before the deletion started can land after a pass, so
// check again until the server reports nothing left.
const MAX_PASSES = 3;

// Every document the app stores under users/{uid}. Keep in step with
// firestore.rules when a new collection or meta doc is added.
export async function deleteUserData(cloudDb: Firestore, userId: string) {
  const collections = ["notes", "folders"].map((name) =>
    collection(cloudDb, "users", userId, name),
  );

  for (let pass = 0; pass < MAX_PASSES; pass += 1) {
    // From the server on purpose: the offline cache may not hold everything.
    const snapshots = await Promise.all(collections.map(getDocsFromServer));
    const refs = snapshots.flatMap((snapshot) =>
      snapshot.docs.map((item) => item.ref),
    );
    if (pass > 0 && refs.length === 0) return;

    await commitInBatches(
      cloudDb,
      refs.map((ref) => (batch) => batch.delete(ref)),
    );
    await Promise.all(
      ["scratchpad", "theme"].map((name) =>
        deleteDoc(doc(cloudDb, "users", userId, "meta", name)),
      ),
    );
  }

  throw new Error("Cloud data is still being written from another session");
}
