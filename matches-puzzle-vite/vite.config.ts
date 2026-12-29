/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from '@unplugin-pwa/vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
      react(),
    VitePWA({
      registerType: 'autoUpdate',
      generateSW: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
      },
      manifest: {
        name: 'Matches Puzzle',
        short_name: 'Matches',
        description: 'Matchstick puzzle game',
        theme_color: '#000000',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/', //TOTO TREBA NAHRADIT PRI NASADENI NA SERVER
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
  },
})
