import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const target = process.env.VITE_API_TARGET || "http://localhost:5055";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5175,
    proxy: {
      "/api": { target, changeOrigin: true },
      "/images": { target, changeOrigin: true },
    },
  },
  build: {
    target: "es2020",
    sourcemap: false,
    minify: "esbuild",
  },
});
