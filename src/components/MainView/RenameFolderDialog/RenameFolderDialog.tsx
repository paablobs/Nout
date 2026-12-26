import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useState } from "react";
import { useTranslation } from "../../../contexts/LanguageContext";

interface RenameFolderDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  initialName: string;
  onRename: (folderName: string) => void;
  onClose: () => void;
}

const RenameFolderDialog = ({
  isOpen,
  fullScreen,
  initialName,
  onRename,
  onClose,
}: RenameFolderDialogProps) => {
  const { t } = useTranslation();
  const [folderName, setFolderName] = useState(initialName);
  const handleClose = () => {
    onClose();
    setFolderName(initialName);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onRename(folderName);
    handleClose();
  };

  return (
    <Dialog
      data-testid="rename-folder-dialog"
      open={isOpen}
      onClose={handleClose}
      fullScreen={fullScreen}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>{t.folder.renameTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t.folder.renameText}</DialogContentText>
          <TextField
            autoFocus
            required
            margin="dense"
            id="folderName"
            name="folderName"
            label={t.folder.name}
            type="text"
            fullWidth
            variant="standard"
            value={folderName}
            slotProps={{
              htmlInput: {
                "data-testid": "folder-rename-input",
                maxLength: 80,
              },
            }}
            onChange={(e) => setFolderName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button data-testid="rename-folder-cancel" onClick={handleClose}>
            {t.common.cancel}
          </Button>
          <Button
            data-testid="rename-folder-submit"
            type="submit"
            variant="contained"
            color="secondary"
          >
            {t.common.rename}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default RenameFolderDialog;
