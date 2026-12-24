import type { Folder } from "../../../repositories/types";
import type { NoteCounts } from "../../../utils/noteCounts";
import type { SelectedView } from "../../../utils/selectedView";

export interface SidebarProps {
  currentView: SelectedView;
  selectedFolderId: string | null;
  folders: Folder[];
  counts: NoteCounts;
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
