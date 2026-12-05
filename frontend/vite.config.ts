import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // O repositório é publicado como um site de projeto no GitHub Pages.
  base: "/JarvisIA/",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
