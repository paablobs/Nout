import type { Folder, Note } from "../repositories/types";
import { filterNotes } from "./filteredNotes";
import { selectedView } from "./selectedView";

export interface NoteCounts {
  notes: number;
  favorites: number;
  trash: number;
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
    trash: filterNotes(notes, selectedView.TRASH, null).length,
    folders: Object.fromEntries(
      folders.map((folder) => [
        folder.id,
        filterNotes(notes, selectedView.FOLDERS, folder.id).length,
      ]),
    ),
  };
}

export interface FolderSummary {
  count: number;
  // Most recent edit in the folder. Missing when it is empty.
  updatedAt?: number;
}

export function summarizeFolders(
  notes: Record<string, Note>,
  folders: Folder[],
): Record<string, FolderSummary> {
  return Object.fromEntries(
    folders.map((folder) => {
      const inside = filterNotes(notes, selectedView.FOLDERS, folder.id);
      return [
        folder.id,
        inside.length === 0
          ? { count: 0 }
          : {
              count: inside.length,
              updatedAt: Math.max(...inside.map((note) => note.updatedAt)),
            },
      ];
    }),
  );
}
