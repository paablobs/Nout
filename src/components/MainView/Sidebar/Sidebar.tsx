import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CloudDoneOutlined as SyncedIcon,
  CloudOffOutlined as LocalIcon,
  CodeOutlined as CodeIcon,
  EditNoteOutlined as NewNoteIcon,
  SettingsOutlined as SettingsIcon,
  WifiOffOutlined as WifiOffIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../../contexts/LanguageContext";
import { selectedView } from "../../../utils/selectedView";
import { canCreateNote, NAV_ITEMS } from "./navItems";
import SidebarFolders from "./SidebarFolders";
import type { SidebarProps } from "./Sidebar.types";

const Sidebar = (props: SidebarProps) => {
  const { t } = useTranslation();
  const {
    currentView,
    counts,
    loading,
    cloudEnabled,
    cloudConnected,
    signedInEmail,
    offline,
    onCloudSignIn,
    onCloudSignOut,
    onOpenSettings,
    onViewChange,
    onNewNote,
  } = props;
  const navCounts: Partial<Record<string, number>> = {
    [selectedView.NOTES]: counts.notes,
    [selectedView.FAVORITES]: counts.favorites,
  };

  return (
    <Stack sx={{ height: "100%", bgcolor: "background.default" }}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", px: 2, pt: 2, pb: 1.5 }}
      >
        <CodeIcon color="primary" sx={{ fontSize: 32 }} />
        <Typography variant="h5" component="div" sx={{ fontWeight: 700 }}>
          Nout
        </Typography>
      </Stack>
      {offline && (
        <Box sx={{ px: 2, pb: 1 }}>
          <Chip
            data-testid="offline-chip"
            icon={<WifiOffIcon />}
            label={t.sidebar.offline}
            size="small"
            color="warning"
          />
        </Box>
      )}
      {canCreateNote(currentView) && (
        <Box sx={{ px: 2, pb: 1 }}>
          <Button
            data-testid="new-note-btn"
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            startIcon={<NewNoteIcon />}
            disabled={loading}
            onClick={onNewNote}
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {t.common.newNote}
          </Button>
        </Box>
      )}
      <List dense>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.view}
            data-testid={`nav-${item.view}`}
            selected={currentView === item.view}
            onClick={() => onViewChange(item.view)}
            sx={{ borderRadius: 2, mx: 1 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={t.views[item.label]} />
            {navCounts[item.view] !== undefined && (
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {navCounts[item.view]}
              </Typography>
            )}
          </ListItemButton>
        ))}
      </List>
      <Divider sx={{ mx: 2 }} />
      <SidebarFolders {...props} />
      <Divider />
      <Stack
        direction="row"
        spacing={1.25}
        sx={{ alignItems: "center", px: 2, py: 1 }}
      >
        <Avatar sx={{ width: 32, height: 32 }}>
          {cloudConnected ? (
            <SyncedIcon fontSize="small" />
          ) : (
            <LocalIcon fontSize="small" />
          )}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {cloudConnected ? (
            <Typography variant="body2" noWrap title={signedInEmail ?? ""}>
              {signedInEmail ?? t.common.signedIn}
            </Typography>
          ) : (
            <Box data-testid="local-only-hint">
              <Typography variant="body2">{t.common.localOnly}</Typography>
              <Typography
                variant="caption"
                component="div"
                sx={{ color: "text.secondary" }}
              >
                {t.sidebar.storedInBrowser}
              </Typography>
            </Box>
          )}
        </Box>
        <Tooltip title={t.common.settings}>
          <IconButton
            data-testid="settings-btn"
            aria-label={t.common.settings}
            onClick={onOpenSettings}
          >
            <SettingsIcon />
          </IconButton>
        </Tooltip>
      </Stack>
      <Box sx={{ px: 2, pb: 1.5 }}>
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
          sx={{ textTransform: "none" }}
        >
          {!cloudEnabled
            ? t.sidebar.cloudDisabled
            : cloudConnected
              ? t.sidebar.signOut
              : t.sidebar.signIn}
        </Button>
      </Box>
    </Stack>
  );
};

export default Sidebar;
