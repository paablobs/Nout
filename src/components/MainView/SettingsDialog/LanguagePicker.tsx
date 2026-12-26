import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useTranslation } from "../../../contexts/LanguageContext";
import { LANGUAGES, type Language } from "../../../i18n/language";

const LanguagePicker = () => {
  const { t, language, setLanguage } = useTranslation();

  return (
    <ToggleButtonGroup
      exclusive
      fullWidth
      color="primary"
      aria-label={t.settings.language}
      value={language}
      onChange={(_event, next: Language | null) => {
        // Null when the selected one is pressed again.
        if (next) setLanguage(next);
      }}
    >
      {LANGUAGES.map(({ value, name }) => (
        <ToggleButton
          key={value}
          data-testid={`language-${value}`}
          value={value}
          lang={value}
          sx={{ textTransform: "none" }}
        >
          {name}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export default LanguagePicker;
