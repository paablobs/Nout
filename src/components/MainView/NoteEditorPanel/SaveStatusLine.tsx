import { Stack, Typography } from "@mui/material";
import {
  CheckCircleOutlined as SavedIcon,
  CloudOffOutlined as OfflineIcon,
  ErrorOutlined as ErrorIcon,
  SyncOutlined as SavingIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../../contexts/LanguageContext";
import type { SaveStatus } from "../../../utils/noteMutationQueue";

interface SaveStatusLineProps {
  status: SaveStatus;
  offline: boolean;
  detail?: string;
}

const SaveStatusLine = ({ status, offline, detail }: SaveStatusLineProps) => {
  const { t } = useTranslation();
  const [Icon, label] =
    status === "error"
      ? [ErrorIcon, t.editor.notSaved]
      : offline
        ? [OfflineIcon, t.editor.offline]
        : status === "saving"
          ? [SavingIcon, t.editor.saving]
          : [SavedIcon, t.editor.saved];

  return (
    <Stack
      data-testid="save-status"
      direction="row"
      spacing={0.5}
      sx={{
        alignItems: "center",
        color: status === "error" ? "#f28b82" : "text.secondary",
      }}
    >
      <Icon sx={{ fontSize: 13 }} />
      <Typography variant="caption" noWrap>
        {detail ? `${label} · ${detail}` : label}
      </Typography>
    </Stack>
  );
};

export default SaveStatusLine;
