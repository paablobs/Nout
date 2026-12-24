import { Stack, Typography } from "@mui/material";
import {
  CheckCircleOutlined as SavedIcon,
  CloudOffOutlined as OfflineIcon,
  ErrorOutlined as ErrorIcon,
  SyncOutlined as SavingIcon,
} from "@mui/icons-material";

import type { SaveStatus } from "../../../utils/noteMutationQueue";

interface SaveStatusLineProps {
  status: SaveStatus;
  offline: boolean;
  detail?: string;
}

const SaveStatusLine = ({ status, offline, detail }: SaveStatusLineProps) => {
  const [Icon, label] =
    status === "error"
      ? [ErrorIcon, "Not saved"]
      : offline
        ? [OfflineIcon, "Offline, will sync"]
        : status === "saving"
          ? [SavingIcon, "Saving…"]
          : [SavedIcon, "Saved"];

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
