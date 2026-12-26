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

import { useTranslation } from "../../../contexts/LanguageContext";
import { TRASH_RETENTION_DAYS } from "../../../utils/noteLifecycle";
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
  const { t } = useTranslation();
  const closeAnd = (action: () => void) => () => {
    onClose();
    action();
  };
  const status = !signedIn
    ? t.account.notesInBrowser
    : offline
      ? t.account.offline
      : t.account.notesSync;

  return (
    <PhoneSheet
      open={open}
      onClose={onClose}
      label={t.common.account}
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
            {signedIn ? (email ?? t.common.signedIn) : t.common.localOnly}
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
            {t.account.signIn}
          </Button>
        </Box>
      )}
      <Box sx={{ px: 2.5, pb: 1.5 }}>
        <Typography variant="overline" sx={{ color: "text.secondary" }}>
          {t.common.accentColor}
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
            primary={t.views.trash}
            secondary={t.trash.kept(TRASH_RETENTION_DAYS)}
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
          <ListItemText primary={t.account.allSettings} />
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
            <ListItemText primary={t.common.signOut} />
          </ListItemButton>
        )}
      </List>
    </PhoneSheet>
  );
};

export default AccountSheet;
