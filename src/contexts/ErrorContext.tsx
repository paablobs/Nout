import {
  createContext,
  use,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { Alert, Snackbar } from "@mui/material";

import type { Translations } from "../i18n/en";
import { useTranslation } from "./LanguageContext";

type ErrorKey = keyof Translations["errors"];

// The cause is shown after the message, for errors that need the detail.
type ReportError = (key: ErrorKey, cause?: unknown) => void;

interface ErrorContextValue {
  reportError: ReportError;
}

const ErrorContext = createContext<ErrorContextValue | null>(null);

const ERROR_DISPLAY_MS = 6000;

export const ErrorProvider = ({ children }: PropsWithChildren) => {
  const [reported, setReported] = useState<{
    key: ErrorKey;
    cause?: unknown;
  } | null>(null);

  const { t } = useTranslation();

  const detail =
    reported?.cause instanceof Error
      ? reported.cause.message
      : t.errors.unknown;
  const message =
    reported &&
    (reported.cause === undefined
      ? t.errors[reported.key]
      : `${t.errors[reported.key]}: ${detail}`);

  const value = useMemo<ErrorContextValue>(
    () => ({ reportError: (key, cause) => setReported({ key, cause }) }),
    [],
  );

  return (
    <ErrorContext value={value}>
      {children}
      <Snackbar
        open={reported !== null}
        autoHideDuration={ERROR_DISPLAY_MS}
        onClose={() => setReported(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="error"
          closeText={t.common.close}
          variant="filled"
          onClose={() => setReported(null)}
        >
          {message}
        </Alert>
      </Snackbar>
    </ErrorContext>
  );
};

export const useReportError = () => {
  const context = use(ErrorContext);

  if (!context) {
    throw new Error("useReportError must be used inside ErrorProvider");
  }

  return context.reportError;
};
