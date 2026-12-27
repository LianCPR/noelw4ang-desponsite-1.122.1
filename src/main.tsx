import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { initI18n } from "@/i18n";
import "@/styles/tokens.css";
import "@/styles/globals.css";

async function bootstrap() {
  await initI18n();

  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root container #root not found");
  }

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
