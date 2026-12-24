import type { Folder, Note } from "../repositories/types";
import { filterNotes } from "./filteredNotes";
import { selectedView } from "./selectedView";

export interface NoteCounts {
  notes: number;
  favorites: number;
  folders: Record<string, number>;
}

// Counts follow filterNotes, so each number matches the list it labels.
export function countNotes(
  notes: Record<string, Note>,
  folders: Folder[],
): NoteCounts {
  return {
    notes: filterNotes(notes, selectedView.NOTES, null).length,
    favorites: filterNotes(notes, selectedView.FAVORITES, null).length,
    folders: Object.fromEntries(
      folders.map((folder) => [
        folder.id,
        filterNotes(notes, selectedView.FOLDERS, folder.id).length,
      ]),
    ),
  };
}
