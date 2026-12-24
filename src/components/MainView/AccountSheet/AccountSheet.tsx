import {
  Avatar,
  Box,
  Button,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import {
  ChevronRight as ChevronIcon,
  CloudOffOutlined as LocalIcon,
  DeleteOutlined as TrashIcon,
  LogoutOutlined as SignOutIcon,
  PersonOutlined as PersonIcon,
  SettingsOutlined as SettingsIcon,
} from "@mui/icons-material";

import PhoneSheet from "../../PhoneSheet/PhoneSheet";
import AccentSwatches from "../SettingsDialog/AccentSwatches";

interface AccountSheetProps {
  open: boolean;
  signedIn: boolean;
  email: string | null;
  offline: boolean;
  accent: string;
  trashCount: number;
  onAccentChange: (accent: string) => void;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenTrash: () => void;
  onOpenSettings: () => void;
}

const rowSx = { px: 2.5, py: 1, borderRadius: 0 };

const AccountSheet = ({
  open,
  signedIn,
  email,
  offline,
  accent,
  trashCount,
  onAccentChange,
  onClose,
  onSignIn,
  onSignOut,
  onOpenTrash,
  onOpenSettings,
}: AccountSheetProps) => {
  const closeAnd = (action: () => void) => () => {
    onClose();
    action();
  };
  const status = !signedIn
    ? "Notes stay in this browser"
    : offline
      ? "Offline. Changes sync later"
      : "Notes sync to your account";

  return (
    <PhoneSheet
      open={open}
      onClose={onClose}
      label="Account"
      testId="account-sheet"
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "center", px: 2.5, py: 1.5 }}
      >
        <Avatar>{signedIn ? <PersonIcon /> : <LocalIcon />}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 700 }}>
            {signedIn ? (email ?? "Signed in") : "Local only"}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {status}
          </Typography>
        </Box>
      </Stack>
      {!signedIn && (
        <Box sx={{ px: 2.5, pb: 1.5 }}>
          <Button
            data-testid="account-sign-in"
            fullWidth
            variant="contained"
            size="large"
            onClick={closeAnd(onSignIn)}
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            Sign in with Google to sync
          </Button>
        </Box>
      )}
      <Box sx={{ px: 2.5, pb: 1.5 }}>
        <Typography variant="overline" sx={{ color: "text.secondary" }}>
          Accent color
        </Typography>
        <AccentSwatches
          accent={accent}
          testIdPrefix="sheet-accent"
          onAccentChange={onAccentChange}
        />
      </Box>
      <List disablePadding>
        <ListItemButton
          data-testid="account-trash"
          onClick={closeAnd(onOpenTrash)}
          sx={rowSx}
        >
          <ListItemIcon>
            <TrashIcon />
          </ListItemIcon>
          <ListItemText
            primary="Trash"
            secondary="Notes are kept for 30 days"
          />
          <Typography variant="body2" sx={{ color: "text.secondary", mr: 0.5 }}>
            {trashCount || ""}
          </Typography>
          <ChevronIcon color="action" />
        </ListItemButton>
        <ListItemButton
          data-testid="account-settings"
          onClick={closeAnd(onOpenSettings)}
          sx={rowSx}
        >
          <ListItemIcon>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText primary="All settings" />
          <ChevronIcon color="action" />
        </ListItemButton>
        {signedIn && (
          <ListItemButton
            data-testid="account-sign-out"
            onClick={closeAnd(onSignOut)}
            sx={rowSx}
          >
            <ListItemIcon>
              <SignOutIcon />
            </ListItemIcon>
            <ListItemText primary="Sign out" />
          </ListItemButton>
        )}
      </List>
    </PhoneSheet>
  );
};

export default AccountSheet;
