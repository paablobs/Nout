import { Fab } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import { useTranslation } from "../../../contexts/LanguageContext";
import { FAB_BOTTOM } from "../phoneLayout";

interface FabNewNoteProps {
  onClick: () => void;
  visible: boolean;
}

const FabNewNote = ({ onClick, visible }: FabNewNoteProps) => {
  const { t } = useTranslation();
  if (!visible) return null;

  return (
    <Fab
      data-testid="fab-new-note"
      color="primary"
      aria-label={t.common.newNote}
      onClick={onClick}
      sx={{
        position: "fixed",
        bottom: FAB_BOTTOM,
        right: 16,
        zIndex: 1000,
      }}
    >
      <AddIcon />
    </Fab>
  );
};

export default FabNewNote;
