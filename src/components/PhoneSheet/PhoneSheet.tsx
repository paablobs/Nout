import { Box, SwipeableDrawer } from "@mui/material";
import type { ReactNode } from "react";

import { useCloseWatcher } from "./useCloseWatcher";

interface PhoneSheetProps {
  open: boolean;
  label: string;
  testId: string;
  onClose: () => void;
  children: ReactNode;
}

// Bottom sheet for phone menus. Drag it down, tap outside or go back to close.
const PhoneSheet = ({
  open,
  label,
  testId,
  onClose,
  children,
}: PhoneSheetProps) => {
  useCloseWatcher(open, onClose);

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      elevation={2}
      onClose={onClose}
      onOpen={() => {}}
      disableSwipeToOpen
      ModalProps={{ keepMounted: false }}
      slotProps={{
        paper: {
          "data-testid": testId,
          role: "dialog",
          "aria-modal": true,
          "aria-label": label,
          sx: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            maxHeight: "85dvh",
          },
        } as object,
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 4,
          flexShrink: 0,
          borderRadius: 2,
          bgcolor: "text.disabled",
          mx: "auto",
          mt: 1.25,
          mb: 0.5,
        }}
      />
      <Box sx={{ overflow: "auto", pb: 1 }}>{children}</Box>
    </SwipeableDrawer>
  );
};

export default PhoneSheet;
