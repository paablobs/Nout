import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Chip,
  Drawer,
  Grid,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";

import useNotes, { type Note } from "../../hooks/useNotes";
import { selectedView, type SelectedView } from "../../utils/selectedView";
import {
  filterNotes,
  isNoteVisibleInView,
  getFirstSelectableNoteId,
} from "../../utils/filteredNotes";
import {
  searchNotes,
  sortByTrashedAtDesc,
  sortByUpdatedAtDesc,
} from "../../utils/noteQuery";
import { countNotes, summarizeFolders } from "../../utils/noteCounts";
import { useTranslation } from "../../contexts/LanguageContext";
import { useSession } from "../../contexts/SessionContext";
import DeleteAccountDialog from "./DeleteAccountDialog/DeleteAccountDialog";
import CreateFolderDialog from "./CreateFolderDialog/CreateFolderDialog";
import DeleteFolderDialog from "./DeleteFolderDialog/DeleteFolderDialog";
import EmptyTrashDialog from "./EmptyTrashDialog/EmptyTrashDialog";
import RenameFolderDialog from "./RenameFolderDialog/RenameFolderDialog";
import SignOutDialog from "./SignOutDialog/SignOutDialog";
import SettingsDialog from "./SettingsDialog/SettingsDialog";
import SearchNotesField from "./SearchNotesField/SearchNotesField";
import Sidebar from "./Sidebar/Sidebar";
import SidebarRail from "./Sidebar/SidebarRail";
import type { SidebarProps } from "./Sidebar/Sidebar.types";
import NoteDragContext from "../NoteDrag/NoteDragContext";
import FolderView from "./FolderView/FolderView";
import FolderList from "./FolderList/FolderList";
import { NoteEditorPanel } from "./NoteEditorPanel/NoteEditorPanel";
import AccountSheet from "./AccountSheet/AccountSheet";
import BottomNav from "./BottomNav/BottomNav";
import FabNewNote from "./FabNewNote/FabNewNote";
import UndoSnackbar from "./UndoSnackbar/UndoSnackbar";
import { useScratchpad } from "./hooks/useScratchpad";
import { useViewState, type ViewState } from "./hooks/useViewState";
import { useDialogs } from "./hooks/useDialogs";
import { useOfflineStatus } from "./hooks/useOfflineStatus";

import "./MainView.css";

const SEARCHABLE_VIEWS: ReadonlySet<string> = new Set([
  selectedView.NOTES,
  selectedView.FAVORITES,
  selectedView.FOLDERS,
]);

interface PhoneHistoryState {
  noutNavigation: true;
  viewState: ViewState;
}

const phoneHistoryState = (viewState: ViewState): PhoneHistoryState => ({
  noutNavigation: true,
  viewState,
});

const phoneParentState = (viewState: ViewState): ViewState => {
  if (viewState.selectedNoteId) {
    return { ...viewState, selectedNoteId: null };
  }
  if (
    viewState.currentView === selectedView.SCRATCHPAD ||
    viewState.currentView === selectedView.TRASH
  ) {
    return {
      currentView: selectedView.NOTES,
      selectedFolderId: null,
      selectedNoteId: null,
    };
  }
  if (
    viewState.currentView === selectedView.FOLDERS &&
    viewState.selectedFolderId
  ) {
    return { ...viewState, selectedFolderId: null };
  }
  return viewState;
};

const needsPhoneParentEntry = (viewState: ViewState): boolean =>
  Boolean(viewState.selectedNoteId) ||
  viewState.currentView === selectedView.SCRATCHPAD ||
  viewState.currentView === selectedView.TRASH ||
  (viewState.currentView === selectedView.FOLDERS &&
    Boolean(viewState.selectedFolderId));

// Every screen above this one, outermost first, so each back lands on one.
const phoneAncestors = (viewState: ViewState): ViewState[] => {
  if (!needsPhoneParentEntry(viewState)) return [];
  const parent = phoneParentState(viewState);
  return [...phoneAncestors(parent), parent];
};

const isPhoneHistoryState = (state: unknown): state is PhoneHistoryState => {
  if (!state || typeof state !== "object") return false;

  const candidate = state as {
    noutNavigation?: unknown;
    viewState?: Partial<ViewState>;
  };
  const viewState = candidate.viewState;
  if (!viewState) return false;

  return (
    candidate.noutNavigation === true &&
    Object.values(selectedView).includes(
      viewState.currentView as SelectedView,
    ) &&
    (typeof viewState.selectedFolderId === "string" ||
      viewState.selectedFolderId === null) &&
    (typeof viewState.selectedNoteId === "string" ||
      viewState.selectedNoteId === null)
  );
};

const resolveEffectiveSelectedNoteId = (
  currentView: SelectedView,
  selectedNoteId: string | null,
  notes: Record<string, Note>,
  selectedFolderId: string | null,
) => {
  if (currentView === selectedView.SCRATCHPAD) {
    return null;
  }

  const selectedNote = selectedNoteId ? (notes[selectedNoteId] ?? null) : null;
  if (isNoteVisibleInView(selectedNote, currentView, selectedFolderId)) {
    return selectedNoteId;
  }

  return getFirstSelectableNoteId(notes, currentView, selectedFolderId);
};

interface MainViewProps {
  accent: string;
  onAccentChange: (accent: string) => void;
}

const MainView = ({ accent, onAccentChange }: MainViewProps) => {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));
  // Below the desktop breakpoint the sidebar shrinks to a rail, so the editor
  // keeps a usable width. The full sidebar opens as a drawer.
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"), {
    noSsr: true,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const listWidth = isTablet ? 300 : 360;
  const [searchQuery, setSearchQuery] = useState("");
  // Keyed per trash action, so trashing again restarts the undo timer.
  const [lastTrashedId, setLastTrashedId] = useState<string | null>(null);
  const { state: viewState, dispatch: viewDispatch } = useViewState();
  const { state: dialogState, dispatch: dialogDispatch } = useDialogs();
  const { currentView, selectedFolderId, selectedNoteId } = viewState;
  const {
    openCreateFolder,
    openDeleteFolder,
    folderToDelete,
    openEmptyTrash,
    openRenameFolder,
    folderToRename,
    openSignOut,
    openSettings,
    openDeleteAccount,
  } = dialogState;

  const {
    user,
    loading: sessionLoading,
    signIn,
    signOut,
    deleteAccount,
    firebaseEnabled,
  } = useSession();

  const {
    loading,
    notes,
    folders,
    saveStatus,
    addNote,
    addFolder,
    renameFolder,
    deleteFolder,
    addFavorite,
    moveNoteToFolder,
    deleteNotes,
    restoreNote,
    undoTrash,
    updateNoteText,
    hideNote,
  } = useNotes();

  const { t } = useTranslation();
  const scratchpad = useScratchpad();
  const offline = useOfflineStatus();
  const [accountOpen, setAccountOpen] = useState(false);

  const viewStateRef = useRef(viewState);
  viewStateRef.current = viewState;

  const validSelectedFolderId = useMemo(() => {
    if (!selectedFolderId) return null;
    return folders.some((folder) => folder.id === selectedFolderId)
      ? selectedFolderId
      : null;
  }, [selectedFolderId, folders]);

  const effectiveSelectedNoteId = useMemo(() => {
    if (currentView === selectedView.SCRATCHPAD) return null;
    if (isPhone) {
      const selectedNote = selectedNoteId
        ? (notes[selectedNoteId] ?? null)
        : null;
      return isNoteVisibleInView(
        selectedNote,
        currentView,
        validSelectedFolderId,
      )
        ? selectedNoteId
        : null;
    }
    return resolveEffectiveSelectedNoteId(
      currentView,
      selectedNoteId,
      notes,
      validSelectedFolderId,
    );
  }, [currentView, selectedNoteId, notes, validSelectedFolderId, isPhone]);

  const selectedNote = effectiveSelectedNoteId
    ? (notes[effectiveSelectedNoteId] ?? null)
    : null;

  const listedNotes = useMemo(() => {
    const visible = filterNotes(notes, currentView, validSelectedFolderId);
    const searched = searchNotes(visible, searchQuery);
    return currentView === selectedView.TRASH
      ? sortByTrashedAtDesc(searched)
      : sortByUpdatedAtDesc(searched);
  }, [notes, currentView, validSelectedFolderId, searchQuery]);

  const isSearchable = SEARCHABLE_VIEWS.has(currentView);
  const folderNoteCount = folderToDelete
    ? Object.values(notes).filter(
        (note) => note.folderId === folderToDelete.id && !note.isTrash,
      ).length
    : 0;

  const showEditorOnPhone =
    isPhone &&
    (Boolean(effectiveSelectedNoteId) ||
      currentView === selectedView.SCRATCHPAD);
  const showList =
    !showEditorOnPhone && currentView !== selectedView.SCRATCHPAD;
  const showFolderList =
    isPhone && currentView === selectedView.FOLDERS && !validSelectedFolderId;
  const showFolderBack =
    isPhone &&
    !showEditorOnPhone &&
    currentView === selectedView.FOLDERS &&
    Boolean(validSelectedFolderId);
  // Trash is opened from the account sheet and has no tab of its own.
  const showTrashBack =
    isPhone && !showEditorOnPhone && currentView === selectedView.TRASH;
  const isFoldersRoot =
    currentView === selectedView.FOLDERS && !validSelectedFolderId;

  const showEditor = isPhone
    ? showEditorOnPhone
    : Boolean(effectiveSelectedNoteId) ||
      currentView === selectedView.SCRATCHPAD;

  const editorTitle = useMemo(() => {
    if (currentView === selectedView.SCRATCHPAD) return t.views.scratchpad;
    if (currentView === selectedView.TRASH) return t.views.trash;
    if (selectedNote?.folderId) {
      const folder = folders.find((f) => f.id === selectedNote.folderId);
      return folder?.name ?? t.views.notes;
    }
    return t.views.notes;
  }, [currentView, selectedNote, folders, t]);

  const viewTitle = useMemo(() => {
    if (currentView === selectedView.SCRATCHPAD) return t.views.scratchpad;
    if (currentView === selectedView.TRASH) return t.views.trash;
    if (currentView === selectedView.NOTES) return t.views.notes;
    if (currentView === selectedView.FAVORITES) return t.views.favorites;
    if (currentView === selectedView.FOLDERS && validSelectedFolderId) {
      const folder = folders.find((f) => f.id === validSelectedFolderId);
      return folder?.name ?? t.views.folders;
    }
    return t.views.folders;
  }, [currentView, validSelectedFolderId, folders, t]);

  useEffect(() => {
    const handlePop = (event: PopStateEvent) => {
      setAccountOpen(false);
      if (isPhoneHistoryState(event.state)) {
        viewDispatch({
          type: "navigationRestore",
          state: event.state.viewState,
        });
      }
    };
    window.addEventListener("popstate", handlePop);

    if (isPhone) {
      const current = viewStateRef.current;
      const top = history.state;
      const topMatchesCurrent =
        isPhoneHistoryState(top) &&
        top.viewState.currentView === current.currentView &&
        top.viewState.selectedFolderId === current.selectedFolderId &&
        top.viewState.selectedNoteId === current.selectedNoteId;
      if (!topMatchesCurrent) {
        if (needsPhoneParentEntry(current)) {
          const topIsNoteInSameList =
            isPhoneHistoryState(top) &&
            Boolean(top.viewState.selectedNoteId) &&
            Boolean(current.selectedNoteId) &&
            top.viewState.currentView === current.currentView &&
            top.viewState.selectedFolderId === current.selectedFolderId;
          if (topIsNoteInSameList) {
            history.replaceState(phoneHistoryState(current), "");
          } else {
            const [root, ...rest] = [...phoneAncestors(current), current];
            history.replaceState(phoneHistoryState(root), "");
            for (const entry of rest) {
              history.pushState(phoneHistoryState(entry), "");
            }
          }
        } else {
          history.replaceState(phoneHistoryState(current), "");
        }
      }
    }
    return () => window.removeEventListener("popstate", handlePop);
  }, [isPhone, viewDispatch]);

  useEffect(() => {
    if (!isPhone) return;
    const top = history.state;
    if (!isPhoneHistoryState(top)) return;
    const staleNoteOpen =
      selectedNoteId &&
      !effectiveSelectedNoteId &&
      currentView !== selectedView.SCRATCHPAD &&
      top.viewState.selectedNoteId === selectedNoteId;
    const staleFolderOpen =
      selectedFolderId &&
      !validSelectedFolderId &&
      currentView === selectedView.FOLDERS &&
      top.viewState.selectedFolderId === selectedFolderId;
    if (staleNoteOpen || staleFolderOpen) {
      history.back();
    }
  }, [
    isPhone,
    selectedNoteId,
    effectiveSelectedNoteId,
    selectedFolderId,
    validSelectedFolderId,
    currentView,
  ]);

  const handleNewNote = () => {
    if (loading) return;
    if (isFoldersRoot) {
      const noteId = addNote(selectedView.NOTES, undefined);
      viewDispatch({ type: "viewChange", view: selectedView.NOTES });
      viewDispatch({ type: "noteSelect", noteId });
      if (isPhone) {
        history.pushState(
          phoneHistoryState({
            currentView: selectedView.NOTES,
            selectedFolderId: null,
            selectedNoteId: noteId,
          }),
          "",
        );
      }
      return;
    }
    const noteId = addNote(currentView, validSelectedFolderId || undefined);
    viewDispatch({ type: "noteSelect", noteId });
    if (isPhone) {
      history.pushState(
        phoneHistoryState({
          currentView,
          selectedFolderId: validSelectedFolderId,
          selectedNoteId: noteId,
        }),
        "",
      );
    }
  };

  const handleNoteSelect = useCallback(
    (noteId: string) => {
      viewDispatch({ type: "noteSelect", noteId });
      if (isPhone) {
        history.pushState(
          phoneHistoryState({
            currentView,
            selectedFolderId: validSelectedFolderId,
            selectedNoteId: noteId,
          }),
          "",
        );
      }
    },
    [viewDispatch, isPhone, currentView, validSelectedFolderId],
  );

  const handleEditorChange = (value: string) => {
    if (currentView === selectedView.SCRATCHPAD) {
      scratchpad.setValue(value);
    } else if (effectiveSelectedNoteId) {
      updateNoteText(effectiveSelectedNoteId, value);
    }
  };

  const handleEditorBack = () => {
    if (isPhone) history.back();
  };

  const handleEditorTrash = () => {
    if (effectiveSelectedNoteId) {
      deleteNotes([effectiveSelectedNoteId]);
      setLastTrashedId(effectiveSelectedNoteId);
      viewDispatch({ type: "noteSelect", noteId: null });
      if (isPhone) {
        history.back();
      }
    }
  };

  const handleTrashNote = (id: string) => {
    deleteNotes([id]);
    setLastTrashedId(id);
    viewDispatch({ type: "noteSelect", noteId: null });
  };

  const handleConfirmDeleteFolder = () => {
    if (folderToDelete) {
      deleteFolder(folderToDelete.id);
      viewDispatch({ type: "clearFolderSelection" });
      if (isPhone && folderToDelete.id === selectedFolderId) {
        history.replaceState(
          phoneHistoryState({
            currentView,
            selectedFolderId: null,
            selectedNoteId: null,
          }),
          "",
        );
      }
    }
    dialogDispatch({ type: "closeDeleteFolder" });
  };

  const handleEmptyTrash = () => {
    const trashNoteIds = Object.keys(notes).filter((id) => notes[id].isTrash);
    deleteNotes(trashNoteIds, true);
    dialogDispatch({ type: "closeEmptyTrash" });
  };

  const handleConfirmSignOut = () => {
    dialogDispatch({ type: "closeSignOut" });
    void signOut();
  };

  const handleConfirmDeleteAccount = () => {
    dialogDispatch({ type: "closeDeleteAccount" });
    void deleteAccount();
  };

  const handleViewChange = (view: SelectedView) => {
    const shouldClearFolder =
      isPhone &&
      view === selectedView.FOLDERS &&
      currentView === selectedView.FOLDERS &&
      Boolean(validSelectedFolderId);
    const nextFolderId = shouldClearFolder ? null : validSelectedFolderId;

    if (shouldClearFolder) {
      if (isPhone) {
        viewDispatch({ type: "clearFolderSelection" });
        viewDispatch({ type: "noteSelect", noteId: null });
        setSearchQuery("");
        history.back();
        return;
      }
      viewDispatch({ type: "clearFolderSelection" });
    } else if (selectedFolderId && !validSelectedFolderId) {
      viewDispatch({ type: "clearFolderSelection" });
    }
    viewDispatch({ type: "viewChange", view });
    viewDispatch({ type: "noteSelect", noteId: null });
    if (isPhone) {
      const state = phoneHistoryState({
        currentView: view,
        selectedFolderId: nextFolderId,
        selectedNoteId: null,
      });
      const drillsIn =
        view === selectedView.SCRATCHPAD || view === selectedView.TRASH;
      if (drillsIn && currentView !== view) {
        history.pushState(state, "");
      } else {
        history.replaceState(state, "");
      }
    }
    setSearchQuery("");
  };

  const handleListBack = () => {
    history.back();
  };

  const handleFolderSelect = (folderId: string) => {
    viewDispatch({ type: "folderSelect", folderId });
    viewDispatch({ type: "noteSelect", noteId: null });
    if (isPhone) {
      history.pushState(
        phoneHistoryState({
          currentView: selectedView.FOLDERS,
          selectedFolderId: folderId,
          selectedNoteId: null,
        }),
        "",
      );
    }
    setSearchQuery("");
  };

  const handleRenameFolder = (folderName: string) => {
    if (folderToRename) {
      renameFolder(folderToRename.id, folderName);
    }
    dialogDispatch({ type: "closeRenameFolder" });
  };

  const counts = countNotes(notes, folders);

  const sidebarProps: SidebarProps = {
    currentView,
    selectedFolderId: validSelectedFolderId,
    folders,
    counts,
    loading: loading || sessionLoading || scratchpad.loading,
    cloudEnabled: firebaseEnabled,
    cloudConnected: Boolean(user),
    signedInEmail: user?.email ?? null,
    offline: Boolean(user) && offline,
    onCloudSignIn: signIn,
    onCloudSignOut: () => dialogDispatch({ type: "openSignOut" }),
    onOpenSettings: () => dialogDispatch({ type: "openSettings" }),
    onViewChange: handleViewChange,
    onFolderSelect: handleFolderSelect,
    onAddFolder: () => dialogDispatch({ type: "openCreateFolder" }),
    onDeleteFolder: (folder) =>
      dialogDispatch({ type: "openDeleteFolder", folder }),
    onRenameFolder: (folder) =>
      dialogDispatch({ type: "openRenameFolder", folder }),
    onNewNote: handleNewNote,
  };

  const closingDrawer = (props: SidebarProps): SidebarProps => {
    const close =
      <Args extends unknown[], Result>(action: (...args: Args) => Result) =>
      (...args: Args): Result => {
        setDrawerOpen(false);
        return action(...args);
      };
    return {
      ...props,
      onCloudSignIn: close(props.onCloudSignIn),
      onCloudSignOut: close(props.onCloudSignOut),
      onOpenSettings: close(props.onOpenSettings),
      onViewChange: close(props.onViewChange),
      onFolderSelect: close(props.onFolderSelect),
      onAddFolder: close(props.onAddFolder),
      onDeleteFolder: close(props.onDeleteFolder),
      onRenameFolder: close(props.onRenameFolder),
      onNewNote: close(props.onNewNote),
    };
  };

  return (
    <div className="mainView">
      {isPhone && !showEditorOnPhone && (
        <div className="mainView__phoneToolbar" data-testid="phone-top-bar">
          {(showFolderBack || showTrashBack) && (
            <IconButton
              aria-label={
                showTrashBack ? t.common.back : t.folder.backToFolders
              }
              onClick={handleListBack}
              edge="start"
              sx={{ mr: 0.5 }}
            >
              <ArrowBackIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            component="h1"
            noWrap
            sx={{ flex: 1, fontWeight: 700 }}
          >
            {viewTitle}
          </Typography>
          {Boolean(user) && offline && (
            <Chip
              label={t.common.offline}
              size="small"
              color="warning"
              sx={{ mr: 1 }}
            />
          )}
          <IconButton
            aria-label={t.common.account}
            onClick={() => setAccountOpen(true)}
          >
            <PersonIcon />
          </IconButton>
        </div>
      )}
      <NoteDragContext folders={folders} onMove={moveNoteToFolder}>
        <Grid
          container
          spacing={0}
          sx={{ gap: isPhone ? 0 : 1.5, flexWrap: "nowrap" }}
          className="mainView__gridContainer"
        >
          {!isPhone && (
            <Grid sx={{ width: isTablet ? 72 : 264, height: "100%" }}>
              {isTablet ? (
                <SidebarRail
                  {...sidebarProps}
                  onExpand={() => setDrawerOpen(true)}
                />
              ) : (
                <Sidebar {...sidebarProps} />
              )}
            </Grid>
          )}
          {isTablet && (
            <Drawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              slotProps={{
                paper: {
                  "data-testid": "sidebar-drawer",
                  sx: { width: 280 },
                } as object,
              }}
            >
              {/* Any pick closes the drawer before acting. */}
              <Sidebar {...closingDrawer(sidebarProps)} />
            </Drawer>
          )}
          {showList && (
            <Grid
              className="mainView__middlePanel"
              sx={{
                gap: 1,
                padding: 1,
                paddingX: isPhone ? 1 : 0,
                // Room to scroll the last card clear of the new note button.
                paddingBottom: isPhone ? "88px" : 1,
                width: isPhone ? undefined : listWidth,
                maxWidth: isPhone ? "100%" : listWidth,
                minWidth: 0,
                flex: isPhone ? "1 1 100%" : "0 0 auto",
              }}
            >
              {showFolderList ? (
                <FolderList
                  folders={folders}
                  summaries={summarizeFolders(notes, folders)}
                  onFolderSelect={handleFolderSelect}
                  onAddFolder={() =>
                    dialogDispatch({ type: "openCreateFolder" })
                  }
                  onRenameFolder={(folder) =>
                    dialogDispatch({ type: "openRenameFolder", folder })
                  }
                  onDeleteFolder={(folder) =>
                    dialogDispatch({ type: "openDeleteFolder", folder })
                  }
                />
              ) : (
                <>
                  {isSearchable && (
                    <SearchNotesField
                      value={searchQuery}
                      onChange={setSearchQuery}
                      sticky={isPhone}
                    />
                  )}
                  <FolderView
                    // A new list per view, so only changes inside one animate.
                    key={`${currentView}:${validSelectedFolderId}`}
                    loading={loading}
                    currentView={currentView}
                    notes={listedNotes}
                    folders={folders}
                    selectedNoteId={
                      isPhone ? selectedNoteId : effectiveSelectedNoteId
                    }
                    searchQuery={searchQuery}
                    signedOut={!user}
                    compact={isPhone}
                    canDrag={!isPhone && !isTablet}
                    onFavNote={addFavorite}
                    onTrashNote={handleTrashNote}
                    onMoveNoteToFolder={moveNoteToFolder}
                    onRestoreNote={restoreNote}
                    onCardSelect={handleNoteSelect}
                    onEmptyTrash={() =>
                      dialogDispatch({ type: "openEmptyTrash" })
                    }
                    onHideNote={hideNote}
                    onNewNote={handleNewNote}
                  />
                </>
              )}
            </Grid>
          )}
          {showEditor && (
            <NoteEditorPanel
              loading={loading}
              currentView={currentView}
              scratchpadValue={scratchpad.value}
              selectedNote={selectedNote}
              effectiveSelectedNoteId={effectiveSelectedNoteId}
              onChange={handleEditorChange}
              isPhone={isPhone}
              onBack={handleEditorBack}
              editorTitle={editorTitle}
              saveStatus={
                currentView !== selectedView.SCRATCHPAD
                  ? saveStatus
                  : user
                    ? undefined
                    : "saved"
              }
              offline={Boolean(user) && offline}
              onFav={
                effectiveSelectedNoteId
                  ? () => addFavorite(effectiveSelectedNoteId)
                  : undefined
              }
              onRestore={
                effectiveSelectedNoteId
                  ? () => restoreNote(effectiveSelectedNoteId)
                  : undefined
              }
              onTrash={
                currentView !== selectedView.TRASH && effectiveSelectedNoteId
                  ? handleEditorTrash
                  : undefined
              }
            />
          )}
        </Grid>
      </NoteDragContext>
      {isPhone && !showEditorOnPhone && !showTrashBack && (
        <BottomNav currentView={currentView} onViewChange={handleViewChange} />
      )}
      {isPhone &&
        !showEditorOnPhone &&
        currentView !== selectedView.TRASH &&
        !isFoldersRoot && <FabNewNote onClick={handleNewNote} visible={true} />}
      {isPhone && (
        <AccountSheet
          open={accountOpen}
          signedIn={Boolean(user)}
          email={user?.email ?? null}
          offline={offline}
          accent={accent}
          trashCount={counts.trash}
          onAccentChange={onAccentChange}
          onClose={() => setAccountOpen(false)}
          onSignIn={() => void signIn()}
          onSignOut={() => dialogDispatch({ type: "openSignOut" })}
          onOpenTrash={() => handleViewChange(selectedView.TRASH)}
          onOpenSettings={() => dialogDispatch({ type: "openSettings" })}
        />
      )}
      <UndoSnackbar
        key={lastTrashedId}
        open={Boolean(lastTrashedId)}
        isPhone={isPhone}
        aboveFab={showFolderList}
        onClose={() => setLastTrashedId(null)}
        onUndo={() => {
          if (lastTrashedId) undoTrash(lastTrashedId);
          setLastTrashedId(null);
        }}
      />
      <CreateFolderDialog
        isOpen={openCreateFolder}
        fullScreen={isPhone}
        onAddFolder={addFolder}
        onClose={() => dialogDispatch({ type: "closeCreateFolder" })}
      />
      <DeleteFolderDialog
        isOpen={openDeleteFolder}
        fullScreen={isPhone}
        folderName={folderToDelete?.name}
        noteCount={folderNoteCount}
        onDeleteFolder={handleConfirmDeleteFolder}
        onClose={() => dialogDispatch({ type: "closeDeleteFolder" })}
      />
      <EmptyTrashDialog
        isOpen={openEmptyTrash}
        fullScreen={isPhone}
        onEmptyTrash={handleEmptyTrash}
        onClose={() => dialogDispatch({ type: "closeEmptyTrash" })}
      />
      <RenameFolderDialog
        key={
          folderToRename ? `${folderToRename.id}:${openRenameFolder}` : "closed"
        }
        isOpen={openRenameFolder}
        fullScreen={isPhone}
        initialName={folderToRename?.name ?? ""}
        onRename={handleRenameFolder}
        onClose={() => dialogDispatch({ type: "closeRenameFolder" })}
      />
      <SignOutDialog
        isOpen={openSignOut}
        fullScreen={isPhone}
        onConfirm={handleConfirmSignOut}
        onClose={() => dialogDispatch({ type: "closeSignOut" })}
      />
      <SettingsDialog
        isOpen={openSettings}
        fullScreen={isPhone}
        accent={accent}
        onAccentChange={onAccentChange}
        onClose={() => dialogDispatch({ type: "closeSettings" })}
        onDeleteAccount={
          user ? () => dialogDispatch({ type: "openDeleteAccount" }) : undefined
        }
      />
      <DeleteAccountDialog
        isOpen={openDeleteAccount}
        fullScreen={isPhone}
        onConfirm={handleConfirmDeleteAccount}
        onClose={() => dialogDispatch({ type: "closeDeleteAccount" })}
      />
    </div>
  );
};

export default MainView;
