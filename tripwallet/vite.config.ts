import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";
import { pwaManifest, pwaWorkbox } from "./src/services/pwa/pwaConfig";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: pwaManifest as any,
      workbox: pwaWorkbox as any,
      devOptions: {
        enabled: true,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  //cors 해결을 위한 프록시 우회 설정
  server: {
    proxy: {
      "/api": {
        // target: "http://localhost:8080",
        target: "https://j14a409.p.ssafy.io",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
