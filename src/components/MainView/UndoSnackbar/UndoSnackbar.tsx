import { Button, Snackbar } from "@mui/material";

interface UndoSnackbarProps {
  open: boolean;
  isPhone: boolean;
  onUndo: () => void;
  onClose: () => void;
}

const UndoSnackbar = ({
  open,
  isPhone,
  onUndo,
  onClose,
}: UndoSnackbarProps) => (
  <Snackbar
    data-testid="undo-snackbar"
    open={open}
    autoHideDuration={6000}
    onClose={(_event, reason) => {
      if (reason !== "clickaway") onClose();
    }}
    message="Note moved to trash"
    // Above the bottom bar and clear of the new note button.
    sx={isPhone ? { bottom: { xs: 72 }, right: { xs: 88 } } : undefined}
    action={
      <Button
        data-testid="undo-trash-btn"
        size="small"
        color="inherit"
        sx={{ fontWeight: 800 }}
        onClick={onUndo}
      >
        Undo
      </Button>
    }
  />
);

export default UndoSnackbar;
