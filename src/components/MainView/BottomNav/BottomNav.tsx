import { alpha, BottomNavigation, BottomNavigationAction } from "@mui/material";
import NotesIcon from "@mui/icons-material/NotesOutlined";
import StarIcon from "@mui/icons-material/StarBorder";
import FolderIcon from "@mui/icons-material/FolderOutlined";
import ScratchpadIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import { BOTTOM_NAV_HEIGHT } from "../phoneLayout";
import { selectedView, type SelectedView } from "../../../utils/selectedView";

interface BottomNavProps {
  currentView: SelectedView;
  onViewChange: (view: SelectedView) => void;
}

// Trash is reached from the account sheet, so each tab has room for its label.
const TABS: {
  view: SelectedView;
  label: string;
  icon: React.ReactNode;
  testId: string;
}[] = [
  {
    view: selectedView.NOTES,
    label: "Notes",
    icon: <NotesIcon />,
    testId: "nav-notes",
  },
  {
    view: selectedView.FAVORITES,
    label: "Favorites",
    icon: <StarIcon />,
    testId: "nav-favorites",
  },
  {
    view: selectedView.FOLDERS,
    label: "Folders",
    icon: <FolderIcon />,
    testId: "nav-folders",
  },
  {
    view: selectedView.SCRATCHPAD,
    label: "Scratchpad",
    icon: <ScratchpadIcon />,
    testId: "nav-scratchpad",
  },
];

const BottomNav = ({ currentView, onViewChange }: BottomNavProps) => {
  const currentIndex = TABS.findIndex((tab) => tab.view === currentView);

  return (
    <BottomNavigation
      data-testid="bottom-nav"
      showLabels
      value={currentIndex >= 0 ? currentIndex : 0}
      onChange={(_event, newValue) => {
        onViewChange(TABS[newValue].view);
      }}
      sx={{
        flexShrink: 0,
        width: "100%",
        maxWidth: "100%",
        height: BOTTOM_NAV_HEIGHT,
        borderTop: 1,
        borderColor: "divider",
        "& .MuiBottomNavigationAction-root": {
          minWidth: 0,
          flex: "1 1 0",
          padding: "8px 0",
        },
        "& .MuiSvgIcon-root": {
          boxSizing: "content-box",
          px: 2,
          py: 0.25,
          borderRadius: 4,
        },
        "& .Mui-selected .MuiSvgIcon-root": {
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.18),
        },
      }}
    >
      {TABS.map((tab) => (
        <BottomNavigationAction
          key={tab.view}
          label={tab.label}
          icon={tab.icon}
          data-testid={tab.testId}
        />
      ))}
    </BottomNavigation>
  );
};

export default BottomNav;
