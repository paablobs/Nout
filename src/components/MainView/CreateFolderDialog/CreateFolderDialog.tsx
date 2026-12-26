import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  TextField,
  DialogActions,
  Button,
} from "@mui/material";
import { useState } from "react";
import { useTranslation } from "../../../contexts/LanguageContext";

interface CreateFolderDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  onAddFolder: (folderName: string) => void;
  onClose: () => void;
}

const CreateFolderDialog = ({
  isOpen,
  fullScreen,
  onAddFolder,
  onClose,
}: CreateFolderDialogProps) => {
  const { t } = useTranslation();
  const [folderName, setFolderName] = useState("");
  const handleClose = () => {
    onClose();
    setFolderName("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onAddFolder(folderName);
    handleClose();
  };

  return (
    <Dialog
      data-testid="create-folder-dialog"
      open={isOpen}
      onClose={handleClose}
      fullScreen={fullScreen}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>{t.folder.addTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t.folder.addText}</DialogContentText>
          <TextField
            data-testid="folder-name-input"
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
            slotProps={{ htmlInput: { maxLength: 80 } }}
            onChange={(e) => setFolderName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button data-testid="create-folder-cancel" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            data-testid="create-folder-submit"
            type="submit"
            variant="contained"
            color="secondary"
          >
            {t.folder.add}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CreateFolderDialog;
