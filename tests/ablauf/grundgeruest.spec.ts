import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test('Start zeigt drei Knöpfe, jede Funktion ist einen Tipp entfernt', async ({ page }) => {
  for (const name of ['Ich hänge', 'Abendabgleich', 'Situation', 'Einstellungen']) {
    await page.goto('./')
    await expect(page.getByRole('link')).toHaveCount(4)
    await page.getByRole('link', { name }).tap()
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await page.getByRole('button', { name: 'Zurück zum Start' }).tap()
    await expect(page.getByRole('link', { name })).toBeVisible()
  }
})

test('startet offline und behält dabei die Unterseiten', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.close()
  const neu = await context.newPage()
  await neu.goto('./')
  await neu.getByRole('link', { name: 'Situation' }).tap()
  await expect(neu.getByRole('heading', { level: 1 })).toHaveText('Situation')
})

test('das Manifest erfüllt die Bedingungen für die Installation', async ({ page, request }) => {
  await page.goto('./')
  const pfad = await page.locator('link[rel=manifest]').getAttribute('href')
  const manifestUrl = new URL(pfad!, page.url())
  const manifest = await (await request.get(manifestUrl.href)).json()
  expect(manifest).toMatchObject({ short_name: 'Jetzt', display: 'standalone', start_url: './', scope: './' })
  for (const icon of manifest.icons) {
    expect((await request.get(new URL(icon.src, manifestUrl).href)).headers()['content-type']).toBe('image/png')
  }
})

test('eine falsche Datei ändert nichts, eine richtige erst nach Bestätigung', async ({ page }) => {
  await page.goto('./#/einstellungen')
  const datei = (text: string) => ({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) })
  const wahl = page.locator('input[type=file]')
  await wahl.setInputFiles(datei('quatsch'))
  await expect(page.getByRole('status')).toContainText('Es wurde nichts geändert')

  const sicherung = {
    app: 'jetzt',
    version: 1,
    exportiert: '2026-03-10T20:00:00.000Z',
    aufgaben: [{ id: 'a', titel: 'Müll 🗑️', tag: '2026-03-10', tageszeit: 'abend', status: 'geparkt' }],
    haenger: { woran: 'Steuer', schritt: '', gestartet: null },
    eimer: [{ id: 'e', zeit: 1773000000000, wert: 7 }],
  }
  await wahl.setInputFiles(datei(JSON.stringify(sicherung)))
  await page.getByRole('button', { name: 'Ersetzen' }).tap()
  await expect(page.getByRole('status')).toContainText('Fertig')

  await page.reload()
  const herunterladen = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Daten exportieren' }).tap()
  const inhalt = JSON.parse(readFileSync(await (await herunterladen).path(), 'utf8'))
  expect({ ...inhalt, exportiert: sicherung.exportiert }).toEqual(sicherung)
})
