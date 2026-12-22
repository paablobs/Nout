import {
  Box,
  Chip,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  List,
  Divider,
  Button,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import {
  DashboardCustomizeOutlined as DashboardCustomizeIcon,
  DeleteOutlined as DeleteIcon,
  StarBorder as StarIcon,
  FolderOutlined as FolderIcon,
  ClearOutlined as ClearIcon,
  NotesOutlined as NotesIcon,
  CreateNewFolderOutlined as CreateNewFolderIcon,
  EditNoteOutlined as NewNoteIcon,
  EditOutlined as RenameFolderIcon,
  CodeOutlined as CodeIcon,
  WifiOffOutlined as WifiOffIcon,
  SettingsOutlined as SettingsIcon,
} from "@mui/icons-material";
import { yellow } from "@mui/material/colors";

import { selectedView, type SelectedView } from "../../../utils/selectedView";
import { DEFAULT_CATEGORY } from "../../../utils/constants";

interface Folder {
  id: string;
  name: string;
  color?: string;
}

interface LeftPanelProps {
  currentView: SelectedView;
  selectedFolderId: string | null;
  folders: Folder[];
  loading: boolean;
  cloudEnabled: boolean;
  cloudConnected: boolean;
  signedInEmail: string | null;
  offline: boolean;
  onCloudSignIn: () => Promise<void>;
  onCloudSignOut: () => void;
  onOpenSettings: () => void;
  onViewChange: (view: SelectedView) => void;
  onFolderSelect: (folderId: string) => void;
  onAddFolder: () => void;
  onDeleteFolder: (folder: Folder) => void;
  onRenameFolder: (folder: Folder) => void;
  onNewNote: () => void;
}

const Sidebar = ({
  currentView,
  selectedFolderId,
  folders,
  loading,
  cloudEnabled,
  cloudConnected,
  signedInEmail,
  offline,
  onCloudSignIn,
  onCloudSignOut,
  onOpenSettings,
  onViewChange,
  onFolderSelect,
  onAddFolder,
  onDeleteFolder,
  onRenameFolder,
  onNewNote,
}: LeftPanelProps) => {
  return (
    <Grid
      container
      spacing={0}
      sx={{ flexDirection: "column", height: "100%" }}
    >
      {offline && (
        <Box
          sx={{
            paddingX: 2,
            paddingTop: 2,
          }}
        >
          <Chip
            data-testid="offline-chip"
            icon={<WifiOffIcon />}
            label="Offline. Changes will sync."
            size="small"
            color="warning"
          />
        </Box>
      )}
      <Grid size="auto">
        <List>
          <ListItem sx={{ paddingRight: 0, paddingTop: 0 }}>
            <ListItemText
              slotProps={{
                primary: { sx: { fontSize: "2rem", fontWeight: "bold" } },
              }}
            >
              <CodeIcon
                sx={{
                  fontSize: "3rem",
                  marginRight: 1,
                  verticalAlign: "top",
                }}
              />
              Nout
            </ListItemText>
            {currentView !== selectedView.TRASH &&
              currentView !== selectedView.SCRATCHPAD && (
                <Button
                  data-testid="new-note-btn"
                  variant="contained"
                  color="secondary"
                  onClick={onNewNote}
                  disabled={loading}
                  sx={{
                    aspectRatio: "1 / 1",
                    minWidth: 0,
                    borderRadius: "50%",
                    padding: 1,
                    marginRight: "10px",
                  }}
                >
                  <NewNoteIcon fontSize="large" />
                </Button>
              )}
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              data-testid="nav-scratchpad"
              selected={currentView === selectedView.SCRATCHPAD}
              onClick={() => onViewChange(selectedView.SCRATCHPAD)}
            >
              <ListItemIcon>
                <DashboardCustomizeIcon />
              </ListItemIcon>
              <ListItemText primary="Scratchpad" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              data-testid="nav-notes"
              selected={currentView === selectedView.NOTES}
              onClick={() => onViewChange(selectedView.NOTES)}
            >
              <ListItemIcon>
                <NotesIcon />
              </ListItemIcon>
              <ListItemText primary={DEFAULT_CATEGORY} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              data-testid="nav-favorites"
              selected={currentView === selectedView.FAVORITES}
              onClick={() => onViewChange(selectedView.FAVORITES)}
            >
              <ListItemIcon>
                <StarIcon />
              </ListItemIcon>
              <ListItemText primary="Favorites" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              data-testid="nav-trash"
              selected={currentView === selectedView.TRASH}
              onClick={() => onViewChange(selectedView.TRASH)}
            >
              <ListItemIcon>
                <DeleteIcon />
              </ListItemIcon>
              <ListItemText primary="Trash" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton data-testid="nav-add-folder" onClick={onAddFolder}>
              <ListItemIcon>
                <CreateNewFolderIcon />
              </ListItemIcon>
              <ListItemText primary="Add folder" />
            </ListItemButton>
          </ListItem>
          <Divider sx={{ margin: 2 }} />
        </List>
      </Grid>
      <Grid
        size="grow"
        sx={{
          overflow: "auto",
          scrollbarGutter: "stable",
        }}
      >
        <List>
          {loading ? (
            <ListItem disablePadding>
              <div style={{ width: "100%", padding: "8px" }}>
                <Skeleton variant="rounded" height={48} />
              </div>
            </ListItem>
          ) : (
            folders.map((folder) => (
              <ListItem
                key={folder.id}
                data-testid={`folder-item-${folder.name}`}
                disablePadding
                secondaryAction={
                  <Box>
                    <IconButton
                      edge="end"
                      data-testid={`rename-folder-${folder.name}`}
                      onClick={() => onRenameFolder(folder)}
                      aria-label="rename-folder"
                      size="small"
                    >
                      <RenameFolderIcon />
                    </IconButton>
                    <IconButton
                      edge="end"
                      data-testid={`delete-folder-${folder.name}`}
                      onClick={() => onDeleteFolder(folder)}
                      aria-label="delete-folder"
                      size="small"
                    >
                      <ClearIcon />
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
                  sx={{ paddingRight: 11, minWidth: 0 }}
                  onClick={() => {
                    onViewChange(selectedView.FOLDERS);
                    onFolderSelect(folder.id);
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <FolderIcon sx={{ color: folder.color ?? yellow[500] }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={folder.name}
                    sx={{ minWidth: 0 }}
                    slotProps={{
                      primary: {
                        noWrap: true,
                        sx: {
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        },
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))
          )}
        </List>
      </Grid>
      <Grid
        size="auto"
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
        }}
        sx={{
          marginBottom: 1,
          padding: 2,
        }}
      >
        {cloudConnected && signedInEmail && (
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              marginBottom: 1,
            }}
          >
            Signed as: {signedInEmail}
          </Typography>
        )}
        {!cloudConnected && (
          <Typography
            data-testid="local-only-hint"
            variant="body2"
            sx={{
              color: "text.secondary",
              marginBottom: 1,
            }}
          >
            Notes are stored in this browser only.
          </Typography>
        )}
        <Button
          data-testid="settings-btn"
          fullWidth
          color="inherit"
          startIcon={<SettingsIcon />}
          onClick={onOpenSettings}
          sx={{ marginBottom: 1 }}
        >
          Settings
        </Button>
        <Button
          data-testid="cloud-auth-btn"
          fullWidth
          color="info"
          variant="outlined"
          disabled={!cloudEnabled || loading}
          onClick={() => {
            if (cloudConnected) {
              onCloudSignOut();
            } else {
              void onCloudSignIn();
            }
          }}
        >
          {!cloudEnabled
            ? "Cloud disabled"
            : cloudConnected
              ? "Sign out from Google"
              : "Sign in with Google"}
        </Button>
      </Grid>
    </Grid>
  );
};

export default Sidebar;
