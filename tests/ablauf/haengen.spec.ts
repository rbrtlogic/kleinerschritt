import { expect, test, type Page } from '@playwright/test'

const woran = (page: Page) => page.getByLabel('Woran hängst du?')
const schritt = (page: Page) => page.getByLabel('Mein nächster Schritt')
const knopf = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

test('vom Hänger bis Erledigt, die Zeit stimmt nach Sperre und Neustart', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-10T10:00:00') })
  await page.goto('./')
  await page.getByRole('link', { name: 'Ich hänge' }).tap()
  await expect(knopf(page, 'Los')).toBeDisabled()
  await woran(page).fill('Steuer')
  await schritt(page).fill('Ordner aus dem Regal holen')
  await knopf(page, 'Los').tap()
  await expect(page.getByRole('timer')).toHaveText(/15:00|14:59/)

  // Die Uhr springt vor, ohne dass dazwischen Takte laufen: wie ein gesperrter Bildschirm.
  await page.clock.fastForward('10:00')
  await expect(page.getByRole('timer')).toHaveText(/^(5:00|4:5\d)$/)

  await page.reload()
  await expect(page.getByRole('timer')).toHaveText(/^4:\d\d$/)
  await page.clock.fastForward('06:00')
  await expect(page.getByRole('timer')).toHaveText('0:00')
  await expect(page.getByRole('status')).toHaveText('Die Zeit ist um.')

  await knopf(page, 'Erledigt').tap()
  await page.getByRole('link', { name: 'Ich hänge' }).tap()
  await expect(woran(page)).toHaveValue('')
  await expect(schritt(page)).toHaveValue('')
})

test('Nicht geschafft behält den Hänger und fragt nach einem kleineren Schritt', async ({ page }) => {
  await page.goto('./#/haengen')
  await woran(page).fill('Steuer')
  await schritt(page).fill('Alles sortieren')
  await knopf(page, 'Los').tap()
  await knopf(page, 'Nicht geschafft').tap()
  await expect(page.getByText('Nimm einen kleineren Schritt')).toBeVisible()
  await expect(woran(page)).toHaveValue('Steuer')
  await expect(schritt(page)).toHaveValue('')
})

const FRAGE =
  'Ich hänge an: Steuer. Nenne mir genau EINEN nächsten Schritt: körperlich ausführbar, höchstens 15 Minuten, ein Satz. Keine Liste, keine Erklärung.'

test('Claude fragen nutzt das Teilen-Menü, die Eingabe übersteht das Beenden der App', async ({ page, context }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (d: ShareData) => void Object.assign(window, { geteilt: d }),
    })
  })
  await page.goto('./#/haengen')
  await woran(page).pressSequentially('Steuer')
  await knopf(page, 'Claude fragen').tap()
  expect(await page.evaluate(() => (window as unknown as { geteilt: ShareData }).geteilt)).toEqual({ text: FRAGE })

  await page.close()
  const neu = await context.newPage()
  await neu.goto('./')
  await neu.getByRole('link', { name: 'Ich hänge' }).tap()
  await expect(woran(neu)).toHaveValue('Steuer')
})

test('ohne Teilen-Menü geht es über die Zwischenablage hin und zurück', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }))
  await page.goto('./#/haengen')
  await woran(page).fill('Steuer')
  await knopf(page, 'Claude fragen').tap()
  await expect(page.getByRole('status')).toContainText('Kopiert')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(FRAGE)

  await knopf(page, 'Einfügen').tap()
  await expect(page.getByRole('status')).toContainText('noch deine Frage')
  await page.evaluate(() => navigator.clipboard.writeText('Hol den Ordner.\n'))
  await knopf(page, 'Einfügen').tap()
  await expect(schritt(page)).toHaveValue('Hol den Ordner.')
  await page.reload()
  await expect(schritt(page)).toHaveValue('Hol den Ordner.')
})

test('ist die Zwischenablage gesperrt, gibt es einen Weg von Hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    const nein = () => Promise.reject(new DOMException('', 'NotAllowedError'))
    Object.defineProperty(navigator, 'clipboard', { value: { readText: nein, writeText: nein } })
  })
  await page.goto('./#/haengen')
  await woran(page).fill('Steuer')
  await knopf(page, 'Claude fragen').tap()
  await expect(page.getByText(FRAGE)).toBeVisible()
  await knopf(page, 'Einfügen').tap()
  await expect(page.getByRole('status')).toContainText('Halte das Feld gedrückt')
  await expect(schritt(page)).toBeFocused()
})
