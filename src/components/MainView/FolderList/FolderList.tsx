import {
  alpha,
  Box,
  Card,
  CardActionArea,
  Fab,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import FolderIcon from "@mui/icons-material/FolderOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolderOutlined";
import { useState } from "react";

import { useTranslation } from "../../../contexts/LanguageContext";
import type { Folder } from "../../../repositories/types";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";
import type { FolderSummary } from "../../../utils/noteCounts";
import { FAB_BOTTOM } from "../phoneLayout";

const DEFAULT_FOLDER_COLOR = "#FFC107";

interface FolderListProps {
  folders: Folder[];
  summaries: Record<string, FolderSummary>;
  onFolderSelect: (folderId: string) => void;
  onRenameFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  onAddFolder: () => void;
}

const FolderList = ({
  folders,
  summaries,
  onFolderSelect,
  onRenameFolder,
  onDeleteFolder,
  onAddFolder,
}: FolderListProps) => {
  const { t, language } = useTranslation();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuFolder, setMenuFolder] = useState<Folder | null>(null);

  const describe = ({ count, updatedAt }: FolderSummary) =>
    [
      count === 0 ? t.folder.noNotes : t.folder.noteCount(count),
      updatedAt ? formatRelativeTime(updatedAt, language) : "",
    ]
      .filter(Boolean)
      .join(" · ");

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setMenuFolder(null);
  };

  return (
    <>
      {folders.length === 0 && (
        <Typography
          sx={{
            px: 2,
            py: 6,
            textAlign: "center",
            color: "text.secondary",
          }}
        >
          {t.folder.noFolders}
        </Typography>
      )}
      {folders.map((folder) => {
        const color = folder.color ?? DEFAULT_FOLDER_COLOR;
        return (
          <Card
            key={folder.id}
            variant="outlined"
            sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}
          >
            <CardActionArea
              data-testid={`folder-list-item-${folder.name}`}
              onClick={() => onFolderSelect(folder.id)}
              sx={{ p: 1.5, minWidth: 0 }}
            >
              <Stack
                direction="row"
                spacing={1.75}
                sx={{ alignItems: "center" }}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 1.5,
                    bgcolor: alpha(color, 0.18),
                  }}
                >
                  <FolderIcon sx={{ color }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700 }}>
                    {folder.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    component="div"
                    noWrap
                    sx={{ color: "text.secondary" }}
                  >
                    {describe(summaries[folder.id] ?? { count: 0 })}
                  </Typography>
                </Box>
              </Stack>
            </CardActionArea>
            <IconButton
              data-testid={`folder-menu-${folder.name}`}
              aria-label={t.folder.optionsFor(folder.name)}
              onClick={(event) => {
                setMenuAnchor(event.currentTarget);
                setMenuFolder(folder);
              }}
              sx={{ width: 48, height: 48, mx: 0.5 }}
            >
              <MoreVertIcon />
            </IconButton>
          </Card>
        );
      })}
      <Fab
        data-testid="new-folder-btn"
        variant="extended"
        color="primary"
        onClick={onAddFolder}
        sx={{
          position: "fixed",
          bottom: FAB_BOTTOM,
          right: 16,
          zIndex: 1000,
          gap: 1,
          textTransform: "none",
          fontWeight: 700,
        }}
      >
        <CreateNewFolderIcon />
        {t.common.newFolder}
      </Fab>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem
          data-testid="folder-rename-option"
          onClick={() => {
            if (menuFolder) onRenameFolder(menuFolder);
            handleMenuClose();
          }}
        >
          {t.common.rename}
        </MenuItem>
        <MenuItem
          data-testid="folder-delete-option"
          onClick={() => {
            if (menuFolder) onDeleteFolder(menuFolder);
            handleMenuClose();
          }}
        >
          {t.common.delete}
        </MenuItem>
      </Menu>
    </>
  );
};

export default FolderList;
