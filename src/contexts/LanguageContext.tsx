import {
  createContext,
  use,
  useEffect,
  useMemo,
  type PropsWithChildren,
} from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Translations } from "../i18n/en";
import { resolveLanguage, TRANSLATIONS, type Language } from "../i18n/language";
import { storageKeys } from "../utils/storageKeys";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider = ({ children }: PropsWithChildren) => {
  // Nothing is stored until a language is picked in Settings.
  const [stored, setLanguage] = useLocalStorage<Language | null>(
    storageKeys.LANGUAGE,
    null,
  );
  const language = resolveLanguage(stored);

  // For screen readers, spell checking and the browser's own translator.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, t: TRANSLATIONS[language] }),
    [language, setLanguage],
  );

  return <LanguageContext value={value}>{children}</LanguageContext>;
};

export const useTranslation = () => {
  const context = use(LanguageContext);

  if (!context) {
    throw new Error("useTranslation must be used inside LanguageProvider");
  }

  return context;
};
