import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { resolve } from "path";

// Widget name is passed via env: WIDGET=quiz-widget npm run build:widget
const widget = process.env.WIDGET ?? "quiz-widget";

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    outDir: "assets",
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(__dirname, `src/widgets/${widget}.html`),
    },
  },
});
