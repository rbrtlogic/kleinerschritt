import { expect, test, type Page } from '@playwright/test'

const stufe = (page: Page, n: number) => page.getByRole('button', { name: String(n), exact: true })
const eintraege = (page: Page) => page.locator('.verlauf li .nur-vorlesen')

test('Karte zeigt alle Fragen und Sätze im vereinbarten Wortlaut', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Situation' }).tap()
  for (const text of [
    'Geht es um den Inhalt? Den kann ich klären oder ändern.',
    'Zeitdruck, Stimmung, Rollen? Meist nicht in meiner Hand.',
    'Nur bei klaren Belegen. Woher weiß ich das gerade?',
    '„Verstehe ich richtig, dass …?“',
    '„Darüber denke ich kurz nach.“',
    '„Ich notiere mir das und komme darauf zurück.“',
  ]) {
    await expect(page.getByText(text, { exact: true })).toBeVisible()
  }
})

test('Eimer: ein Tipp speichert, der Verlauf zeigt den höchsten Wert je Tag', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-10T09:00:00') })
  await page.goto('./#/situation')
  await stufe(page, 9).tap()
  await stufe(page, 6).tap() // Korrektur innerhalb von 10 Minuten
  await expect(stufe(page, 6)).toHaveAttribute('aria-pressed', 'true')

  await page.clock.setFixedTime(new Date('2026-03-10T15:00:00'))
  await page.reload()
  await expect(page.locator('[aria-pressed=true]')).toHaveCount(0)
  await stufe(page, 3).tap()
  await page.clock.setFixedTime(new Date('2026-03-12T09:00:00'))
  await page.reload()
  await stufe(page, 10).tap()

  await expect(page.locator('.verlauf')).toBeHidden()
  await page.getByText('Verlauf', { exact: true }).tap()
  await expect(eintraege(page)).toHaveCount(14)
  await expect(eintraege(page).nth(11)).toHaveText('Dienstag, 10. März: 6')
  await expect(eintraege(page).nth(12)).toHaveText('Mittwoch, 11. März: kein Eintrag')
  await expect(eintraege(page).nth(13)).toHaveText('Donnerstag, 12. März: 10')
})
