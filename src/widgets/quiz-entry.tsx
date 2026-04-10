import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QuizWidget } from "./QuizWidget";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QuizWidget />
  </StrictMode>
);
