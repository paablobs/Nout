import { Box, Button, ListItem, Skeleton, Typography } from "@mui/material";
import { Delete as DeleteIcon } from "@mui/icons-material";
import { useState, type ReactNode } from "react";
import { useTranslation } from "../../../contexts/LanguageContext";
import { selectedView, type SelectedView } from "../../../utils/selectedView";
import type { Note } from "../../../repositories/types";
import CustomCard from "../../Card/Card";
import NoteActionsSheet from "../../Card/NoteActionsSheet";
import DraggableNote from "../../NoteDrag/DraggableNote";
import NoteList from "../../NoteList/NoteList";

interface Folder {
  id: string;
  name: string;
  color?: string;
}

interface MiddlePanelProps {
  loading: boolean;
  currentView: SelectedView;
  notes: Note[];
  folders: Folder[];
  selectedNoteId: string | null;
  searchQuery: string;
  signedOut: boolean;
  compact?: boolean;
  // Desktop: the folders are on screen to drop a note on.
  canDrag: boolean;
  onFavNote: (noteId: string) => void;
  onTrashNote: (noteId: string) => void;
  onMoveNoteToFolder: (noteId: string, folderId: string | null) => void;
  onRestoreNote: (noteId: string) => void;
  onCardSelect?: (noteId: string) => void;
  onEmptyTrash?: () => void;
  onHideNote: (noteId: string) => void;
  onNewNote: () => void;
}

const EmptyState = ({ text, action }: { text: string; action?: ReactNode }) => (
  <Box
    data-testid="notes-empty-state"
    sx={{
      paddingX: 2,
      paddingY: 6,
      textAlign: "center",
    }}
  >
    <Typography
      sx={{
        color: "text.secondary",
      }}
    >
      {text}
    </Typography>
    {action ? (
      <Box
        sx={{
          marginTop: 2,
        }}
      >
        {action}
      </Box>
    ) : null}
  </Box>
);

const FolderView = ({
  loading,
  currentView,
  notes,
  folders,
  selectedNoteId,
  searchQuery,
  signedOut,
  compact,
  canDrag,
  onFavNote,
  onTrashNote,
  onMoveNoteToFolder,
  onRestoreNote,
  onCardSelect,
  onEmptyTrash,
  onHideNote,
  onNewNote,
}: MiddlePanelProps) => {
  const { t } = useTranslation();
  // The note is kept while the sheet slides out, even if it left the list.
  const [sheetNote, setSheetNote] = useState<Note | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  if (loading) {
    return (
      <>
        {Array.from({ length: 4 }).map((_, index) => (
          <Box
            key={`notes-loading-${index}`}
            sx={{
              padding: 1,
            }}
          >
            <Skeleton variant="rounded" height={82} />
          </Box>
        ))}
      </>
    );
  }

  if (notes.length === 0) {
    if (searchQuery.trim()) {
      return <EmptyState text={t.list.noMatches} />;
    }
    switch (currentView) {
      case selectedView.NOTES:
        return (
          <EmptyState
            text={signedOut ? t.list.noNotesSignedOut : t.list.noNotes}
            action={
              <Button data-testid="empty-state-new-note" onClick={onNewNote}>
                {t.common.newNote}
              </Button>
            }
          />
        );
      case selectedView.FAVORITES:
        return <EmptyState text={t.list.noFavorites} />;
      case selectedView.TRASH:
        return <EmptyState text={t.list.trashEmpty} />;
      case selectedView.FOLDERS:
        return (
          <EmptyState
            text={t.list.folderEmpty}
            action={
              <Button data-testid="empty-state-new-note" onClick={onNewNote}>
                {t.common.newNote}
              </Button>
            }
          />
        );
      default:
        return null;
    }
  }

  return (
    <>
      {currentView === selectedView.TRASH && (
        <ListItem disablePadding>
          <Button
            data-testid="empty-trash-btn"
            onClick={onEmptyTrash}
            sx={{
              borderRadius: 1,
              textTransform: "none",
            }}
            color="error"
            fullWidth
            variant="contained"
            startIcon={<DeleteIcon />}
            size="large"
          >
            {t.common.emptyTrash}
          </Button>
        </ListItem>
      )}
      <NoteList
        notes={notes}
        animated={!searchQuery.trim()}
        renderNote={(card) => (
          <DraggableNote
            noteId={card.id}
            text={card.text}
            folderId={card.folderId ?? null}
            disabled={!canDrag || card.isTrash}
          >
            <CustomCard
              id={card.id}
              text={card.text}
              isFav={card.isFav}
              isTrash={card.isTrash}
              isHidden={card.isHidden}
              updatedAt={card.updatedAt}
              trashedAt={card.trashedAt}
              onFav={() => onFavNote(card.id)}
              onTrash={() => onTrashNote(card.id)}
              onHide={() => onHideNote(card.id)}
              onMoveToFolder={onMoveNoteToFolder}
              onRestore={
                currentView === selectedView.TRASH
                  ? () => onRestoreNote(card.id)
                  : undefined
              }
              folders={folders}
              folderId={card.folderId}
              onSelect={onCardSelect ? () => onCardSelect(card.id) : undefined}
              selected={selectedNoteId === card.id}
              compact={compact}
              onOpenActions={
                compact
                  ? () => {
                      setSheetNote(card);
                      setSheetOpen(true);
                    }
                  : undefined
              }
            />
          </DraggableNote>
        )}
      />
      {compact && sheetNote && (
        <NoteActionsSheet
          open={sheetOpen}
          note={sheetNote}
          folders={folders}
          onClose={() => setSheetOpen(false)}
          onFav={() => onFavNote(sheetNote.id)}
          onMove={(folderId) => onMoveNoteToFolder(sheetNote.id, folderId)}
          onHide={() => onHideNote(sheetNote.id)}
          onTrash={() => onTrashNote(sheetNote.id)}
        />
      )}
    </>
  );
};

export default FolderView;
