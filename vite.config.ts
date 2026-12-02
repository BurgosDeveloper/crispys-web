import "dotenv/config";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import netlify from "@netlify/vite-plugin";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    netlify({
      edgeFunctions: { enabled: false },
    }),
  ],
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    proxy: {
      "/api": "http://127.0.0.1:5173",
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
