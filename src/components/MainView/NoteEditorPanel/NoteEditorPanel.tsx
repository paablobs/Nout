import {
  Alert,
  Box,
  Button,
  IconButton,
  Skeleton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { yellow } from "@mui/material/colors";
import {
  ArrowBack as ArrowBackIcon,
  DeleteOutlined as DeleteOutlineIcon,
  Star as StarIcon,
  StarBorder as StarredIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../../contexts/LanguageContext";
import { selectedView, type SelectedView } from "../../../utils/selectedView";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";
import { TRASH_RETENTION_DAYS } from "../../../utils/noteLifecycle";
import type { SaveStatus } from "../../../utils/noteMutationQueue";
import type { Note } from "../../../hooks/useNotes";
import { useKeyboardInset } from "../hooks/useKeyboardInset";
import Tiptap from "../../TextEditor/TipTap";
import SaveStatusLine from "./SaveStatusLine";

interface NoteEditorPanelProps {
  loading: boolean;
  currentView: SelectedView;
  scratchpadValue: string;
  selectedNote: Note | null;
  effectiveSelectedNoteId: string | null;
  onChange: (value: string) => void;
  isPhone: boolean;
  onBack: () => void;
  editorTitle: string;
  // Omitted when the save state is not known (the synced scratchpad).
  saveStatus?: SaveStatus;
  offline: boolean;
  onTrash?: () => void;
  onFav?: () => void;
  onRestore?: () => void;
}

export const NoteEditorPanel = ({
  loading,
  currentView,
  scratchpadValue,
  selectedNote,
  effectiveSelectedNoteId,
  onChange,
  isPhone,
  onBack,
  editorTitle,
  saveStatus,
  offline,
  onTrash,
  onFav,
  onRestore,
}: NoteEditorPanelProps) => {
  const { t, language } = useTranslation();
  const keyboardInset = useKeyboardInset();
  const isTrash = currentView === selectedView.TRASH;
  const content =
    currentView === selectedView.SCRATCHPAD
      ? scratchpadValue
      : (selectedNote?.text ?? "");
  const edited = selectedNote
    ? formatRelativeTime(selectedNote.updatedAt, language)
    : "";
  const favLabel = selectedNote?.isFav
    ? t.note.removeFavorite
    : t.note.addFavorite;

  return (
    <Box
      className="mainView__rightPanel"
      sx={{
        flex: 1,
        minWidth: 0,
        width: isPhone ? "100%" : undefined,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
        paddingBottom: isPhone ? `${keyboardInset}px` : 0,
      }}
    >
      <Toolbar
        variant="dense"
        sx={{
          gap: 1,
          flexShrink: 0,
          borderBottom: 1,
          borderColor: "divider",
          px: { xs: 1 },
          py: 0.5,
        }}
      >
        {isPhone && (
          <IconButton edge="start" onClick={onBack} aria-label={t.common.back}>
            <ArrowBackIcon />
          </IconButton>
        )}
        <Box sx={{ flex: 1, minWidth: 0, pl: isPhone ? 0 : 1 }}>
          <Typography variant="subtitle2" component="div" noWrap>
            {editorTitle}
          </Typography>
          {!isTrash && !loading && saveStatus && (
            <SaveStatusLine
              status={saveStatus}
              offline={offline}
              detail={edited ? t.editor.edited(edited) : undefined}
            />
          )}
        </Box>
        {!isTrash && selectedNote && onFav && (
          <Tooltip title={favLabel}>
            <IconButton
              data-testid="editor-fav-btn"
              aria-label={favLabel}
              onClick={onFav}
            >
              {selectedNote.isFav ? (
                <StarIcon sx={{ color: yellow[700] }} />
              ) : (
                <StarredIcon />
              )}
            </IconButton>
          </Tooltip>
        )}
        {!isTrash && onTrash && (
          <Tooltip title={t.note.moveToTrash}>
            <IconButton
              edge="end"
              onClick={onTrash}
              aria-label={t.note.deleteNote}
            >
              <DeleteOutlineIcon />
            </IconButton>
          </Tooltip>
        )}
      </Toolbar>
      {isTrash && selectedNote && (
        <Alert
          data-testid="trash-alert"
          severity="warning"
          variant="outlined"
          sx={{ m: 1.5, alignItems: "center", flexShrink: 0 }}
          action={
            <Button color="inherit" size="small" onClick={onRestore}>
              {t.note.restore}
            </Button>
          }
        >
          {t.trash.readOnly(TRASH_RETENTION_DAYS)}
        </Alert>
      )}
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {loading ? (
          <Skeleton variant="rectangular" width="100%" height="100%" />
        ) : (
          <Tiptap
            content={content}
            onChange={onChange}
            editable={!isTrash}
            toolbar={isPhone ? "bottom" : "top"}
            key={effectiveSelectedNoteId || selectedView.SCRATCHPAD}
          />
        )}
      </Box>
    </Box>
  );
};
