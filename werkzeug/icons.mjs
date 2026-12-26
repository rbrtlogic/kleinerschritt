// Erzeugt die PNG-Symbole aus public/icon.svg. Nur nötig, wenn sich das Symbol ändert.
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const svg = readFileSync('public/icon.svg', 'utf8')
const eckig = svg.replace(' rx="112"', '')
const browser = await chromium.launch()
for (const [datei, groesse, bild] of [
  ['icon-192.png', 192, svg],
  ['icon-512.png', 512, svg],
  ['icon-maskable-512.png', 512, eckig],
  ['apple-touch-icon.png', 180, eckig],
]) {
  const seite = await browser.newPage({ viewport: { width: groesse, height: groesse } })
  await seite.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${bild}`)
  await seite.screenshot({ path: `public/${datei}`, omitBackground: true })
}
await browser.close()
