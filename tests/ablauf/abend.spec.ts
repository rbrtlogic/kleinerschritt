import { expect, test, type Page } from '@playwright/test'

const knopf = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const karte = (page: Page, titel: string) => page.getByRole('group', { name: titel })

async function ergaenze(page: Page, titel: string, zeit: string) {
  await page.getByLabel('Was noch?').fill(titel)
  await page.getByText(zeit, { exact: true }).last().tap()
  await knopf(page, 'Dazu').tap()
}

async function oeffne(page: Page) {
  await page.goto('./')
  await page.getByRole('link', { name: 'Abendabgleich' }).tap()
}

test('zwei Abende: planen, abgleichen, parken, zurückholen', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-10T21:00:00') })
  await oeffne(page)
  await expect(page.getByText('Für heute steht nichts an.')).toBeVisible()
  await knopf(page, 'Weiter zu morgen').tap()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Morgen, Mittwoch, 11. März')
  await ergaenze(page, 'Wäsche', 'Abends')
  await ergaenze(page, 'Anruf', 'Morgens')
  await ergaenze(page, 'Einkauf', 'Mittags')
  await expect(page.getByLabel('Was noch?')).toHaveCount(0)

  // Streichen macht wieder Platz. Getipptes ohne "Dazu" geht bei "Fertig" mit.
  await knopf(page, 'Einkauf streichen').tap()
  await page.getByLabel('Was noch?').fill('Regal')
  await knopf(page, 'Fertig').tap()
  await expect(page.getByRole('link', { name: 'Situation' })).toBeVisible()

  // Nächster Abend, nach Mitternacht: Der 11. März zählt noch als heute.
  await page.clock.setFixedTime(new Date('2026-03-12T00:30:00'))
  await page.reload()
  await oeffne(page)
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Heute, Mittwoch, 11. März')
  await expect(page.locator('.titel')).toHaveText(['Anruf', 'Regal', 'Wäsche'])

  await karte(page, 'Anruf').getByRole('button', { name: 'Streichen' }).tap()
  await karte(page, 'Anruf').getByRole('button', { name: 'Erledigt' }).tap()
  await expect(karte(page, 'Anruf').getByRole('button', { pressed: true })).toHaveText('Erledigt')
  await karte(page, 'Regal').getByRole('button', { name: 'Parken' }).tap()
  await karte(page, 'Wäsche').getByRole('button', { name: 'Morgen' }).tap()
  await knopf(page, 'Weiter zu morgen').tap()

  const geplant = page.getByRole('list', { name: 'Für morgen geplant' }).getByRole('listitem')
  await expect(geplant).toHaveCount(1)
  await expect(geplant).toContainText('Wäsche')
  await expect(page.getByText('Regal')).toBeHidden()
  await page.getByText('Geparkt', { exact: true }).tap()
  await knopf(page, 'Regal für morgen holen').tap()
  await expect(geplant).toHaveCount(2)
  await expect(page.getByText('Geparkt', { exact: true })).toHaveCount(0)
})

test('ein ausgelassener Abend: Offenes bleibt ohne Markierung, Geparktes bleibt weg', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-10T21:00:00') })
  await oeffne(page)
  await knopf(page, 'Weiter zu morgen').tap()
  await ergaenze(page, 'Anruf', 'Morgens')
  await ergaenze(page, 'Regal', 'Morgens')
  await page.clock.setFixedTime(new Date('2026-03-11T21:00:00'))
  await oeffne(page)
  await page.reload()
  await karte(page, 'Regal').getByRole('button', { name: 'Parken' }).tap()

  await page.clock.setFixedTime(new Date('2026-03-15T21:00:00'))
  await page.reload()
  await expect(page.locator('.titel')).toHaveText(['Anruf'])
  await expect(page.getByRole('main')).not.toContainText(/überfällig|Regal/i)
})

test('bleibt die App über Nacht offen, beginnt der neue Tag beim Zurückkehren', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-03-10T21:00:00') })
  await oeffne(page)
  await knopf(page, 'Weiter zu morgen').tap()
  await ergaenze(page, 'Anruf', 'Morgens')
  await page.clock.setFixedTime(new Date('2026-03-11T20:00:00'))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Heute, Mittwoch, 11. März')
  await expect(page.locator('.titel')).toHaveText(['Anruf'])
})
