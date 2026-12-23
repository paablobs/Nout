import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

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
}: DeleteAccountDialogProps) => (
  <Dialog
    data-testid="delete-account-dialog"
    open={isOpen}
    onClose={onClose}
    fullScreen={fullScreen}
  >
    <DialogTitle>Delete account</DialogTitle>
    <DialogContent>
      <DialogContentText>
        This permanently deletes your Nout account and all its notes, folders,
        scratchpad and settings, including the copies in this browser. It cannot
        be undone. Your Google account is not affected. Google will ask you to
        sign in again to confirm.
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button data-testid="delete-account-cancel" onClick={onClose}>
        Cancel
      </Button>
      <Button
        data-testid="delete-account-confirm"
        onClick={onConfirm}
        color="error"
        variant="contained"
      >
        Delete account
      </Button>
    </DialogActions>
  </Dialog>
);

export default DeleteAccountDialog;
