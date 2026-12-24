import {
  DashboardCustomizeOutlined as ScratchpadIcon,
  DeleteOutlined as DeleteIcon,
  NotesOutlined as NotesIcon,
  StarBorder as StarIcon,
} from "@mui/icons-material";

import { DEFAULT_CATEGORY } from "../../../utils/constants";
import { selectedView, type SelectedView } from "../../../utils/selectedView";

// Shared by the full sidebar and the tablet rail.
export const NAV_ITEMS: {
  view: SelectedView;
  label: string;
  icon: React.ReactNode;
}[] = [
  { view: selectedView.NOTES, label: DEFAULT_CATEGORY, icon: <NotesIcon /> },
  { view: selectedView.FAVORITES, label: "Favorites", icon: <StarIcon /> },
  {
    view: selectedView.SCRATCHPAD,
    label: "Scratchpad",
    icon: <ScratchpadIcon />,
  },
  { view: selectedView.TRASH, label: "Trash", icon: <DeleteIcon /> },
];

export const canCreateNote = (view: SelectedView) =>
  view !== selectedView.TRASH && view !== selectedView.SCRATCHPAD;
