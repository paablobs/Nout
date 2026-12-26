import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "../../../contexts/LanguageContext";

interface DeleteAccountDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const DeleteAccountDialog = ({
  isOpen,
  fullScreen,
  onConfirm,
  onClose,
}: DeleteAccountDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog
      data-testid="delete-account-dialog"
      open={isOpen}
      onClose={onClose}
      fullScreen={fullScreen}
    >
      <DialogTitle>{t.common.deleteAccount}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t.account.deleteText}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button data-testid="delete-account-cancel" onClick={onClose}>
          {t.common.cancel}
        </Button>
        <Button
          data-testid="delete-account-confirm"
          onClick={onConfirm}
          color="error"
          variant="contained"
        >
          {t.common.deleteAccount}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteAccountDialog;
