import {
  Box,
  Chip,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import {
  DeleteOutlineOutlined as DeleteIcon,
  FolderOffOutlined as NoFolderIcon,
  FolderOutlined as FolderIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  VisibilityOffOutlined as HideIcon,
  VisibilityOutlined as ShowIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../contexts/LanguageContext";
import type { Folder, Note } from "../../repositories/types";
import { getNotePreview } from "../../utils/notePreview";
import PhoneSheet from "../PhoneSheet/PhoneSheet";

interface NoteActionsSheetProps {
  open: boolean;
  note: Note;
  folders: Folder[];
  onClose: () => void;
  onFav: () => void;
  onMove: (folderId: string | null) => void;
  onHide: () => void;
  onTrash: () => void;
}

const rowSx = { px: 2.5, py: 1.25, borderRadius: 0 };

// Phone counterpart of NoteActionsMenu.
const NoteActionsSheet = ({
  open,
  note,
  folders,
  onClose,
  onFav,
  onMove,
  onHide,
  onTrash,
}: NoteActionsSheetProps) => {
  const { t } = useTranslation();
  const closeAnd = (action: () => void) => () => {
    onClose();
    action();
  };
  const current = folders.find((folder) => folder.id === note.folderId);
  const title = getNotePreview(note.text).title || t.common.newNote;
  const targets = [
    { id: null, name: t.note.noFolder, color: undefined, testId: "no-folder" },
    ...folders.map((folder) => ({
      ...folder,
      testId: `folder-${folder.name}`,
    })),
  ];

  return (
    <PhoneSheet
      open={open}
      onClose={onClose}
      label={t.note.actionsFor(title)}
      testId="note-actions-sheet"
    >
      <Typography noWrap sx={{ px: 2.5, pt: 1, fontWeight: 700 }}>
        {title}
      </Typography>
      {folders.length > 0 && (
        <Box sx={{ px: 2.5, pt: 1, pb: 2 }}>
          <Typography variant="overline" sx={{ color: "text.secondary" }}>
            {t.note.moveTo}
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {targets.map(({ id, name, color, testId }) => {
              const selected = id === (current?.id ?? null);
              return (
                <Chip
                  key={id ?? "none"}
                  data-testid={`move-to-${testId}`}
                  label={name}
                  aria-pressed={selected}
                  color={selected ? "primary" : "default"}
                  variant={selected ? "filled" : "outlined"}
                  icon={
                    id ? (
                      <FolderIcon style={selected ? undefined : { color }} />
                    ) : (
                      <NoFolderIcon />
                    )
                  }
                  onClick={closeAnd(() => {
                    if (!selected) onMove(id);
                  })}
                  sx={{ height: 40, borderRadius: 5, px: 0.5 }}
                />
              );
            })}
          </Box>
        </Box>
      )}
      <Divider />
      <List disablePadding>
        <ListItemButton
          data-testid="sheet-fav-btn"
          onClick={closeAnd(onFav)}
          sx={rowSx}
        >
          <ListItemIcon>
            {note.isFav ? <StarIcon /> : <StarBorderIcon />}
          </ListItemIcon>
          <ListItemText
            primary={note.isFav ? t.note.removeFavorite : t.note.addFavorite}
          />
        </ListItemButton>
        {current && (
          <ListItemButton
            data-testid={`hide-note-${note.id}`}
            onClick={closeAnd(onHide)}
            sx={rowSx}
          >
            <ListItemIcon>
              {note.isHidden ? <ShowIcon /> : <HideIcon />}
            </ListItemIcon>
            <ListItemText
              primary={
                note.isHidden ? t.note.showInNotes : t.note.hideFromNotes
              }
            />
          </ListItemButton>
        )}
        <ListItemButton
          data-testid={`trash-btn-${note.id}`}
          onClick={closeAnd(onTrash)}
          sx={{ ...rowSx, color: "#f28b82" }}
        >
          <ListItemIcon sx={{ color: "inherit" }}>
            <DeleteIcon />
          </ListItemIcon>
          <ListItemText primary={t.note.moveToTrash} />
        </ListItemButton>
      </List>
    </PhoneSheet>
  );
};

export default NoteActionsSheet;
