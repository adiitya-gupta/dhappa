import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: { proxy: { "/api": { target: "http://localhost:8787", ws: true } } },
  plugins: [react(), VitePWA({
    registerType: "autoUpdate",
    manifest: { id: "/", name: "Dhappa", short_name: "Dhappa", description: "Finds when your friends are free, and gets you moving together.", start_url: "/", scope: "/", display: "standalone", orientation: "portrait", background_color: "#FFC531", theme_color: "#FFFFFF",
      icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }] },
    workbox: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"], globIgnores: ["**/*cyrillic*", "**/*vietnamese*"], navigateFallbackDenylist: [/^\/api\//] },
  })],
});
