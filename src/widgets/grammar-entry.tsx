import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GrammarWidget } from "./GrammarWidget";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GrammarWidget />
  </StrictMode>
);
