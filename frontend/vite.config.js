import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { catalogPreview } from "./scripts/catalogPreview.js";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.DEV_API_TARGET || "http://127.0.0.1:8000";
  return {
    plugins: [
      react(),
      tailwindcss(),
      command === "serve" && mode === "catalog"
        ? catalogPreview(env.CATALOG_GIT_DIR)
        : null,
    ],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": { target, changeOrigin: true },
        "/storage": { target, changeOrigin: true },
        "/sanctum": { target, changeOrigin: true },
        "/login": { target, changeOrigin: true },
        "/logout": { target, changeOrigin: true },
        "/register": { target, changeOrigin: true },
      },
    },
  };
});
