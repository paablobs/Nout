import { Button, Snackbar } from "@mui/material";

import { FAB_BOTTOM } from "../phoneLayout";

interface UndoSnackbarProps {
  open: boolean;
  isPhone: boolean;
  // The new folder button is too wide to share a row with.
  aboveFab: boolean;
  onUndo: () => void;
  onClose: () => void;
}

const UndoSnackbar = ({
  open,
  isPhone,
  aboveFab,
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
    // Above the bottom bar and clear of the floating button.
    sx={
      isPhone
        ? aboveFab
          ? { bottom: { xs: FAB_BOTTOM + 64 } }
          : { bottom: { xs: FAB_BOTTOM }, right: { xs: 88 } }
        : undefined
    }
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
