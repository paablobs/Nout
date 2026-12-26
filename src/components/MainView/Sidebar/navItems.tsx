import {
  DashboardCustomizeOutlined as ScratchpadIcon,
  DeleteOutlined as DeleteIcon,
  NotesOutlined as NotesIcon,
  StarBorder as StarIcon,
} from "@mui/icons-material";

import type { Translations } from "../../../i18n/en";
import { selectedView, type SelectedView } from "../../../utils/selectedView";

export type ViewLabel = keyof Translations["views"];

// Shared by the full sidebar and the tablet rail.
export const NAV_ITEMS: {
  view: SelectedView;
  label: ViewLabel;
  icon: React.ReactNode;
}[] = [
  { view: selectedView.NOTES, label: "notes", icon: <NotesIcon /> },
  { view: selectedView.FAVORITES, label: "favorites", icon: <StarIcon /> },
  {
    view: selectedView.SCRATCHPAD,
    label: "scratchpad",
    icon: <ScratchpadIcon />,
  },
  { view: selectedView.TRASH, label: "trash", icon: <DeleteIcon /> },
];

export const canCreateNote = (view: SelectedView) =>
  view !== selectedView.TRASH && view !== selectedView.SCRATCHPAD;
