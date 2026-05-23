import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'robots.txt', 'agrisen-logo.png'],
      manifest: {
        name: 'AgriSen AI - Assistant Agricole',
        short_name: 'AgriSen',
        description: 'Intelligence agricole au service des agriculteurs africains.',
        theme_color: '#0d4722',
        background_color: '#fdfbf7',
        display: 'standalone',
        icons: [
          {
            src: 'agrisen-logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
