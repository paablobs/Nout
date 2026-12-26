import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import { useTranslation } from "../../../contexts/LanguageContext";

interface DeleteFolderDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  folderName: string | undefined;
  noteCount: number;
  onDeleteFolder: () => void;
  onClose: () => void;
}

const DeleteFolderDialog = ({
  isOpen,
  fullScreen,
  folderName,
  noteCount,
  onDeleteFolder,
  onClose,
}: DeleteFolderDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog
      data-testid="delete-folder-dialog"
      open={isOpen}
      onClose={onClose}
      fullScreen={fullScreen}
    >
      <DialogTitle>{t.folder.deleteTitle}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t.folder.deleteText(folderName ?? "", noteCount)}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button data-testid="delete-folder-cancel" onClick={onClose}>
          {t.common.cancel}
        </Button>
        <Button
          data-testid="delete-folder-confirm"
          onClick={onDeleteFolder}
          color="error"
          variant="contained"
        >
          {t.common.delete}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteFolderDialog;
