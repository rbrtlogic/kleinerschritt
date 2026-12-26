import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import * as db from '../../src/db'
import { erstelleSicherung, leseSicherung, SicherungFehler } from '../../src/logik/sicherung'
import { leereDaten, type Daten } from '../../src/logik/typen'

const beispiel: Daten = {
  aufgaben: [
    { id: 'a', titel: 'Müll "raus" – 🗑️\nzweite Zeile', tag: '2026-03-10', tageszeit: 'morgen', status: 'offen' },
    { id: 'b', titel: 'Anruf', tag: '2026-03-09', tageszeit: 'mittag', status: 'erledigt' },
    { id: 'c', titel: 'Regal', tag: '2026-03-01', tageszeit: 'abend', status: 'geparkt' },
    { id: 'd', titel: 'Alt', tag: '2026-03-01', tageszeit: 'abend', status: 'gestrichen' },
  ],
  haenger: { woran: 'Steuer', schritt: 'Ordner holen', gestartet: 1_773_000_000_123 },
  eimer: [
    { id: 'e', zeit: 1_773_000_000_000, wert: 1 },
    { id: 'f', zeit: 1_773_100_000_000, wert: 10 },
  ],
}

let zaehler = 0
const neuerName = () => `test-${++zaehler}`

test('eine neue Datenbank ist leer', async () => {
  expect(await db.ladeAlles(await db.oeffneDb(neuerName()))).toEqual(leereDaten())
})

test('Daten sind nach Schließen und erneutem Öffnen noch da', async () => {
  const name = neuerName()
  const erste = await db.oeffneDb(name)
  for (const a of beispiel.aufgaben) await db.speichereAufgabe(erste, a)
  for (const e of beispiel.eimer) await db.speichereEimer(erste, e)
  await db.speichereHaenger(erste, beispiel.haenger)
  erste.close()
  expect(await db.ladeAlles(await db.oeffneDb(name))).toEqual(beispiel)
})

test('Export und Import sind verlustfrei und ersetzen alles', async () => {
  const quelle = await db.oeffneDb(neuerName())
  await db.ersetzeAlles(quelle, beispiel)
  const datei = erstelleSicherung(await db.ladeAlles(quelle), 0)

  const ziel = await db.oeffneDb(neuerName())
  await db.speichereAufgabe(ziel, { ...beispiel.aufgaben[0]!, id: 'alt' })
  await db.ersetzeAlles(ziel, leseSicherung(datei))
  expect(await db.ladeAlles(ziel)).toEqual(beispiel)
})

test('ein gescheiterter Import lässt die alten Daten unberührt', async () => {
  const d = await db.oeffneDb(neuerName())
  await db.ersetzeAlles(d, beispiel)
  const kaputt = { ...leereDaten(), aufgaben: [{ titel: 'ohne id' }] } as unknown as Daten
  await expect(db.ersetzeAlles(d, kaputt)).rejects.toThrow()
  expect(await db.ladeAlles(d)).toEqual(beispiel)
})

const mit = (aenderung: object) => JSON.stringify({ ...JSON.parse(erstelleSicherung(beispiel, 0)), ...aenderung })

test.each([
  ['kein JSON', 'hallo'],
  ['leere Datei', ''],
  ['null', 'null'],
  ['fremde App', mit({ app: 'andere' })],
  ['andere Version', mit({ version: 2 })],
  ['Aufgaben fehlen', mit({ aufgaben: undefined })],
  ['Hänger fehlt', mit({ haenger: undefined })],
  ['unbekannter Status', mit({ aufgaben: [{ ...beispiel.aufgaben[0], status: 'neu' }] })],
  ['unmöglicher Tag', mit({ aufgaben: [{ ...beispiel.aufgaben[0], tag: '2026-02-30' }] })],
  ['doppelte ID', mit({ aufgaben: [beispiel.aufgaben[0], beispiel.aufgaben[0]] })],
  ['Eimer außerhalb 1 bis 10', mit({ eimer: [{ ...beispiel.eimer[0], wert: 11 }] })],
])('lehnt ab: %s', (_, text) => {
  expect(() => leseSicherung(text)).toThrow(SicherungFehler)
})
