import { useCloudSync } from "../../../hooks/useCloudSync";
import { storageKeys } from "../../../utils/storageKeys";
import { useTranslation } from "../../../contexts/LanguageContext";
import { db } from "../../../config/firebase";

export function useScratchpad() {
  const { t } = useTranslation();
  const { value, setValue, loading } = useCloudSync<string>({
    storageKey: storageKeys.SCRATCHPAD,
    firestorePath: (userId) => ({
      db: db!,
      docPath: `users/${userId}/meta/scratchpad`,
    }),
    defaultValue: t.scratchpadWelcome,
  });

  return { value, setValue, loading };
}
