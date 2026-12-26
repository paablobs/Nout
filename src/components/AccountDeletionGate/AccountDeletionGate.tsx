import type { PropsWithChildren } from "react";
import {
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { useTranslation } from "../../contexts/LanguageContext";
import { useSession } from "../../contexts/SessionContext";
import { createNoutTheme } from "../../theme";
import { DEFAULT_ACCENT } from "../../utils/accentTheme";

const theme = createNoutTheme(DEFAULT_ACCENT);

// Unmounts the whole app while the account is being deleted, so no
// subscription or pending save can write the data back.
const AccountDeletionGate = ({ children }: PropsWithChildren) => {
  const { accountDeletion, dismissAccountDeletion } = useSession();
  const { t } = useTranslation();

  if (!accountDeletion) return children;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          p: 3,
          textAlign: "center",
        }}
      >
        <CircularProgress />
        {accountDeletion === "here" ? (
          <Typography>{t.account.deleting}</Typography>
        ) : (
          <>
            <Typography>{t.account.deletingElsewhere}</Typography>
            {/* Way out if that tab was closed before it finished. */}
            <Button onClick={dismissAccountDeletion}>
              {t.account.continueAnyway}
            </Button>
          </>
        )}
      </Box>
    </ThemeProvider>
  );
};

export default AccountDeletionGate;
