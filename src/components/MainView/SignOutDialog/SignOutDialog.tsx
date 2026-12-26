import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "../../../contexts/LanguageContext";

interface SignOutDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const SignOutDialog = ({
  isOpen,
  fullScreen,
  onConfirm,
  onClose,
}: SignOutDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog
      data-testid="sign-out-dialog"
      open={isOpen}
      onClose={onClose}
      fullScreen={fullScreen}
    >
      <DialogTitle>{t.common.signOut}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t.account.signOutText}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button data-testid="sign-out-cancel" onClick={onClose}>
          {t.common.cancel}
        </Button>
        <Button
          data-testid="sign-out-confirm"
          onClick={onConfirm}
          color="error"
          variant="contained"
        >
          {t.common.signOut}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SignOutDialog;
