import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative Pfade: läuft unter jeder Adresse, auch in einem Unterordner (GitHub Pages).
  base: './',
  plugins: [
    react(),
    VitePWA({
      // Neue Versionen werden still geladen und gelten ab dem nächsten Öffnen.
      // Bewusst kein automatisches Neuladen: Das würde beim Tippen stören.
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] },
      manifest: {
        name: 'Jetzt',
        short_name: 'Jetzt',
        description: 'Vom Verstehen ins Tun.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f5f3ee',
        theme_color: '#f5f3ee',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/logik/**/*.test.ts'] },
})
