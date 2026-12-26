import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import { useTranslation } from "../../../contexts/LanguageContext";

interface EmptyTrashDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  onEmptyTrash: () => void;
  onClose: () => void;
}

const EmptyTrashDialog = ({
  isOpen,
  fullScreen,
  onEmptyTrash,
  onClose,
}: EmptyTrashDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog
      data-testid="empty-trash-dialog"
      open={isOpen}
      onClose={onClose}
      fullScreen={fullScreen}
    >
      <DialogTitle>{t.common.emptyTrash}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t.trash.emptyText}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button data-testid="empty-trash-cancel" onClick={onClose}>
          {t.common.cancel}
        </Button>
        <Button
          data-testid="empty-trash-confirm"
          onClick={onEmptyTrash}
          color="error"
          variant="contained"
        >
          {t.common.emptyTrash}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EmptyTrashDialog;
