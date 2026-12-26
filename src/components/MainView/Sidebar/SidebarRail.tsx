import {
  alpha,
  Box,
  Divider,
  Fab,
  IconButton,
  Stack,
  Tooltip,
} from "@mui/material";
import {
  EditNoteOutlined as NewNoteIcon,
  FolderOutlined as FolderIcon,
  Menu as MenuIcon,
  SettingsOutlined as SettingsIcon,
  WifiOffOutlined as WifiOffIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../../contexts/LanguageContext";
import { selectedView } from "../../../utils/selectedView";
import { canCreateNote, NAV_ITEMS } from "./navItems";
import type { SidebarProps } from "./Sidebar.types";

interface RailButtonProps {
  label: string;
  testId: string;
  selected?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const RailButton = ({
  label,
  testId,
  selected,
  onClick,
  children,
}: RailButtonProps) => (
  <Tooltip title={label} placement="right">
    <IconButton
      data-testid={testId}
      aria-label={label}
      aria-current={selected ? "page" : undefined}
      color={selected ? "primary" : "default"}
      onClick={onClick}
      sx={(theme) => ({
        width: 48,
        height: 48,
        flexShrink: 0,
        borderRadius: 3,
        ...(selected && {
          backgroundColor: alpha(theme.palette.primary.main, 0.16),
        }),
      })}
    >
      {children}
    </IconButton>
  </Tooltip>
);

// Tablet navigation. Folder management and sign-in live in the full sidebar,
// which the menu button opens. Its test ids are prefixed so they stay unique.
const SidebarRail = ({
  currentView,
  selectedFolderId,
  folders,
  loading,
  offline,
  onOpenSettings,
  onViewChange,
  onFolderSelect,
  onNewNote,
  onExpand,
}: SidebarProps & { onExpand: () => void }) => {
  const { t } = useTranslation();

  return (
    <Stack
      data-testid="sidebar-rail"
      spacing={1}
      sx={{
        alignItems: "center",
        height: "100%",
        overflowY: "auto",
        py: 1.5,
        borderRight: 1,
        borderColor: "divider",
        scrollbarWidth: "none",
      }}
    >
      <RailButton
        label={t.sidebar.open}
        testId="rail-expand"
        onClick={onExpand}
      >
        <MenuIcon />
      </RailButton>
      {canCreateNote(currentView) && (
        <Fab
          data-testid="rail-new-note"
          size="medium"
          color="primary"
          aria-label={t.common.newNote}
          disabled={loading}
          onClick={onNewNote}
          sx={{ flexShrink: 0 }}
        >
          <NewNoteIcon />
        </Fab>
      )}
      {NAV_ITEMS.map((item) => (
        <RailButton
          key={item.view}
          label={t.views[item.label]}
          testId={`rail-nav-${item.view}`}
          selected={currentView === item.view}
          onClick={() => onViewChange(item.view)}
        >
          {item.icon}
        </RailButton>
      ))}
      <Divider flexItem sx={{ mx: 1.5 }} />
      {folders.map((folder) => (
        <RailButton
          key={folder.id}
          label={folder.name}
          testId={`rail-folder-${folder.name}`}
          selected={
            currentView === selectedView.FOLDERS &&
            selectedFolderId === folder.id
          }
          onClick={() => {
            onViewChange(selectedView.FOLDERS);
            onFolderSelect(folder.id);
          }}
        >
          <FolderIcon sx={{ color: folder.color }} />
        </RailButton>
      ))}
      <Box sx={{ flex: 1 }} />
      {offline && (
        <WifiOffIcon color="warning" titleAccess={t.common.offline} />
      )}
      <RailButton
        label={t.common.settings}
        testId="rail-settings"
        onClick={onOpenSettings}
      >
        <SettingsIcon />
      </RailButton>
    </Stack>
  );
};

export default SidebarRail;
