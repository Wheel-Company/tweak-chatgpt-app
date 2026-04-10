import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StatsWidget } from "./StatsWidget";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StatsWidget />
  </StrictMode>
);
