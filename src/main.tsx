import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import AccountDeletionGate from "./components/AccountDeletionGate/AccountDeletionGate.tsx";
import { SessionProvider } from "./contexts/SessionContext.tsx";
import { ErrorProvider } from "./contexts/ErrorContext.tsx";
import { LanguageProvider } from "./contexts/LanguageContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <ErrorProvider>
        <SessionProvider>
          <AccountDeletionGate>
            <App />
          </AccountDeletionGate>
        </SessionProvider>
      </ErrorProvider>
    </LanguageProvider>
  </StrictMode>,
);
