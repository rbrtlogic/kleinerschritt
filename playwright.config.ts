import { defineConfig } from '@playwright/test'

// Wie auf GitHub Pages liegt die App in einem Unterordner.
const adresse = 'http://localhost:4173/unterordner/'

export default defineConfig({
  testDir: 'tests/ablauf',
  use: {
    baseURL: adresse,
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort --base /unterordner/',
    url: adresse,
  },
})
