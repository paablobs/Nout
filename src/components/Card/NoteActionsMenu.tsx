import {
  Divider,
  ListItemIcon,
  ListSubheader,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Check as CheckIcon,
  DeleteOutlineOutlined as DeleteIcon,
  FolderOffOutlined as NoFolderIcon,
  FolderOutlined as FolderIcon,
  VisibilityOffOutlined as HideIcon,
  VisibilityOutlined as ShowIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../contexts/LanguageContext";
import type { Folder } from "../../repositories/types";

interface NoteActionsMenuProps {
  noteId: string;
  anchorEl: HTMLElement | null;
  folders: Folder[];
  folderId?: string | null;
  isHidden?: boolean;
  onClose: () => void;
  onMove: (folderId: string | null) => void;
  onHide: () => void;
  onTrash: () => void;
}

const NoteActionsMenu = ({
  noteId,
  anchorEl,
  folders,
  folderId,
  isHidden,
  onClose,
  onMove,
  onHide,
  onTrash,
}: NoteActionsMenuProps) => {
  const { t } = useTranslation();
  const closeAnd = (action: () => void) => () => {
    onClose();
    action();
  };
  const current = folders.find((folder) => folder.id === folderId);

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      slotProps={{ paper: { sx: { minWidth: 230 } } }}
    >
      {folders.length > 0 && [
        <ListSubheader
          key="header"
          sx={{ bgcolor: "transparent", lineHeight: "32px" }}
        >
          {t.note.moveTo}
        </ListSubheader>,
        <MenuItem
          key="none"
          data-testid="move-to-no-folder"
          selected={!current}
          onClick={closeAnd(() => {
            if (current) onMove(null);
          })}
        >
          <ListItemIcon>
            <NoFolderIcon fontSize="small" />
          </ListItemIcon>
          {t.note.noFolder}
          {!current && <CheckIcon fontSize="small" sx={{ ml: "auto" }} />}
        </MenuItem>,
        ...folders.map((folder) => (
          <MenuItem
            key={folder.id}
            data-testid={`move-to-folder-${folder.name}`}
            selected={folder.id === folderId}
            onClick={closeAnd(() => {
              if (folder.id !== folderId) onMove(folder.id);
            })}
          >
            <ListItemIcon>
              <FolderIcon fontSize="small" sx={{ color: folder.color }} />
            </ListItemIcon>
            {folder.name}
            {folder.id === folderId && (
              <CheckIcon fontSize="small" sx={{ ml: "auto" }} />
            )}
          </MenuItem>
        )),
        <Divider key="divider" />,
      ]}
      {current && (
        <MenuItem
          data-testid={`hide-note-${noteId}`}
          onClick={closeAnd(onHide)}
        >
          <ListItemIcon>
            {isHidden ? (
              <ShowIcon fontSize="small" />
            ) : (
              <HideIcon fontSize="small" />
            )}
          </ListItemIcon>
          {isHidden ? t.note.showInNotes : t.note.hideFromNotes}
        </MenuItem>
      )}
      <MenuItem
        data-testid={`trash-btn-${noteId}`}
        onClick={closeAnd(onTrash)}
        sx={{ color: "#f28b82" }}
      >
        <ListItemIcon>
          <DeleteIcon fontSize="small" color="inherit" />
        </ListItemIcon>
        {t.note.moveToTrash}
      </MenuItem>
    </Menu>
  );
};

export default NoteActionsMenu;
