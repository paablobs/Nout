import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { blue } from "@mui/material/colors";
import { useTranslation } from "../../../contexts/LanguageContext";
import { ACCENT_PRESETS, DEFAULT_ACCENT } from "../../../utils/accentTheme";
import AccentSwatches from "./AccentSwatches";
import LanguagePicker from "./LanguagePicker";

interface SettingsDialogProps {
  isOpen: boolean;
  fullScreen?: boolean;
  accent: string;
  onAccentChange: (accent: string) => void;
  onClose: () => void;
  // Only passed when signed in.
  onDeleteAccount?: () => void;
}

const SWATCH_SIZE = 40;

const SettingsDialog = ({
  isOpen,
  fullScreen,
  accent,
  onAccentChange,
  onClose,
  onDeleteAccount,
}: SettingsDialogProps) => {
  const { t } = useTranslation();
  const isDefault = accent === DEFAULT_ACCENT;
  const isCustom =
    !isDefault && !ACCENT_PRESETS.some((preset) => preset.value === accent);

  return (
    <Dialog
      data-testid="settings-dialog"
      open={isOpen}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="xs"
      aria-labelledby="settings-dialog-title"
    >
      <DialogTitle id="settings-dialog-title">{t.common.settings}</DialogTitle>
      <DialogContent>
        <Typography variant="subtitle2" component="h3" gutterBottom>
          {t.common.accentColor}
        </Typography>
        <AccentSwatches
          accent={accent}
          testIdPrefix="accent"
          onAccentChange={onAccentChange}
        />
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 2.5 }}>
          {/* Uncontrolled on purpose: React's onChange fires on every drag
              step of a color input. The native change event fires once the
              pick is committed. Keyed on the stored accent so a preset or
              reset remounts it with the new value. */}
          <Box
            component="input"
            type="color"
            key={accent}
            id="accent-custom"
            data-testid="accent-custom-input"
            aria-label={t.settings.customAccentColor}
            defaultValue={isDefault ? blue[200] : accent}
            ref={(el: HTMLInputElement | null) => {
              if (!el) return;
              const handleCommit = () => onAccentChange(el.value);
              el.addEventListener("change", handleCommit);
              return () => el.removeEventListener("change", handleCommit);
            }}
            sx={{
              width: SWATCH_SIZE,
              height: SWATCH_SIZE,
              padding: 0,
              border: 2,
              borderColor: isCustom ? "text.primary" : "transparent",
              borderRadius: "50%",
              background: "none",
              cursor: "pointer",
              "&::-webkit-color-swatch-wrapper": { padding: 0 },
              "&::-webkit-color-swatch": { border: 0, borderRadius: "50%" },
              "&::-moz-color-swatch": { border: 0, borderRadius: "50%" },
            }}
          />
          <Typography
            component="label"
            htmlFor="accent-custom"
            variant="body2"
            sx={{ color: isCustom ? "text.primary" : "text.secondary" }}
          >
            {t.settings.customColor}
          </Typography>
        </Box>
        <Typography
          variant="subtitle2"
          component="h3"
          gutterBottom
          sx={{ mt: 3 }}
        >
          {t.settings.language}
        </Typography>
        <LanguagePicker />
        {onDeleteAccount && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" component="h3" gutterBottom>
              {t.common.account}
            </Typography>
            <Button
              data-testid="delete-account-open"
              color="error"
              variant="outlined"
              onClick={onDeleteAccount}
            >
              {t.common.deleteAccount}
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          data-testid="accent-reset"
          onClick={() => onAccentChange(DEFAULT_ACCENT)}
          disabled={isDefault}
        >
          {t.settings.resetColor}
        </Button>
        <Button data-testid="settings-close" onClick={onClose}>
          {t.common.close}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SettingsDialog;
