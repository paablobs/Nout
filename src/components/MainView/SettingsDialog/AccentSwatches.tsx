import { Box, ButtonBase } from "@mui/material";
import { blue } from "@mui/material/colors";
import { useTranslation } from "../../../contexts/LanguageContext";
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT,
  DEFAULT_SECONDARY,
} from "../../../utils/accentTheme";

const SWATCH_SIZE = 40;

// Shows both colors of the original palette: MUI's default primary and the
// default green action color.
const DEFAULT_SWATCH_BACKGROUND = `linear-gradient(135deg, ${blue[200]} 50%, ${DEFAULT_SECONDARY} 50%)`;

const SWATCHES = [
  {
    name: "Default" as const,
    value: DEFAULT_ACCENT,
    background: DEFAULT_SWATCH_BACKGROUND,
  },
  ...ACCENT_PRESETS.map((preset) => ({ ...preset, background: preset.value })),
];

interface AccentSwatchesProps {
  accent: string;
  testIdPrefix: string;
  onAccentChange: (accent: string) => void;
}

const AccentSwatches = ({
  accent,
  testIdPrefix,
  onAccentChange,
}: AccentSwatchesProps) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
      {SWATCHES.map(({ name, value, background }) => {
        const selected = accent === value;
        return (
          <ButtonBase
            key={name}
            data-testid={`${testIdPrefix}-${name.toLowerCase()}`}
            aria-label={t.settings.accents[name]}
            aria-pressed={selected}
            title={t.settings.accents[name]}
            onClick={() => onAccentChange(value)}
            sx={{
              width: SWATCH_SIZE,
              height: SWATCH_SIZE,
              borderRadius: "50%",
              background,
              border: 2,
              borderColor: selected ? "text.primary" : "transparent",
              outline: selected ? 0 : "1px solid rgba(255, 255, 255, 0.2)",
              outlineOffset: -2,
            }}
          />
        );
      })}
    </Box>
  );
};

export default AccentSwatches;
