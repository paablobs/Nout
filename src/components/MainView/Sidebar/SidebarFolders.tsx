import { useState } from "react";
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  FolderOutlined as FolderIcon,
  MoreVert as MoreIcon,
} from "@mui/icons-material";
import { yellow } from "@mui/material/colors";

import type { Folder } from "../../../repositories/types";
import { selectedView } from "../../../utils/selectedView";
import type { SidebarProps } from "./Sidebar.types";

const SidebarFolders = ({
  currentView,
  selectedFolderId,
  folders,
  counts,
  loading,
  onViewChange,
  onFolderSelect,
  onAddFolder,
  onDeleteFolder,
  onRenameFolder,
}: SidebarProps) => {
  const [menu, setMenu] = useState<{
    anchor: HTMLElement;
    folder: Folder;
  } | null>(null);

  const runFromMenu = (action: (folder: Folder) => void) => () => {
    if (menu) action(menu.folder);
    setMenu(null);
  };

  return (
    <>
      <List
        dense
        sx={{ flex: 1, minHeight: 0, overflow: "auto" }}
        subheader={
          <ListSubheader
            sx={{
              bgcolor: "inherit",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            FOLDERS
            <Tooltip title="New folder">
              <IconButton
                data-testid="nav-add-folder"
                size="small"
                aria-label="New folder"
                onClick={onAddFolder}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </ListSubheader>
        }
      >
        {loading ? (
          <ListItem>
            <Skeleton variant="rounded" height={36} width="100%" />
          </ListItem>
        ) : (
          folders.map((folder) => (
            <ListItem
              key={folder.id}
              data-testid={`folder-item-${folder.name}`}
              disablePadding
              sx={{
                "& .folder-more": { opacity: 0 },
                "&:hover .folder-more, &:focus-within .folder-more": {
                  opacity: 1,
                },
                "&:hover .folder-count, &:focus-within .folder-count": {
                  opacity: 0,
                },
                "@media (hover: none)": {
                  "& .folder-more": { opacity: 1 },
                  "& .folder-count": { display: "none" },
                },
              }}
              secondaryAction={
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    "& > *": { gridArea: "1 / 1" },
                  }}
                >
                  <Typography
                    className="folder-count"
                    variant="caption"
                    sx={{ color: "text.secondary", pointerEvents: "none" }}
                  >
                    {counts.folders[folder.id] ?? 0}
                  </Typography>
                  <IconButton
                    className="folder-more"
                    data-testid={`folder-menu-${folder.name}`}
                    edge="end"
                    size="small"
                    aria-label={`Options for ${folder.name}`}
                    onClick={(event) =>
                      setMenu({ anchor: event.currentTarget, folder })
                    }
                  >
                    <MoreIcon fontSize="small" />
                  </IconButton>
                </Box>
              }
            >
              <ListItemButton
                data-testid={`folder-btn-${folder.name}`}
                selected={
                  currentView === selectedView.FOLDERS &&
                  selectedFolderId === folder.id
                }
                onClick={() => {
                  onViewChange(selectedView.FOLDERS);
                  onFolderSelect(folder.id);
                }}
                sx={{ borderRadius: 2, mx: 1, minWidth: 0 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <FolderIcon sx={{ color: folder.color ?? yellow[500] }} />
                </ListItemIcon>
                <ListItemText
                  primary={folder.name}
                  slotProps={{ primary: { noWrap: true } }}
                />
              </ListItemButton>
            </ListItem>
          ))
        )}
      </List>
      <Menu
        anchorEl={menu?.anchor}
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
      >
        <MenuItem
          data-testid={`rename-folder-${menu?.folder.name}`}
          onClick={runFromMenu(onRenameFolder)}
        >
          Rename
        </MenuItem>
        <MenuItem
          data-testid={`delete-folder-${menu?.folder.name}`}
          onClick={runFromMenu(onDeleteFolder)}
          sx={{ color: "#f28b82" }}
        >
          Delete
        </MenuItem>
      </Menu>
    </>
  );
};

export default SidebarFolders;
