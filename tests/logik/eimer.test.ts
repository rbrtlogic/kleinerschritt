import { expect, test } from 'vitest'
import { eimerTipp, geradeEingetragen, verlauf } from '../../src/logik/eimer'
import type { EimerWert } from '../../src/logik/typen'

const um = (tag: number, stunde: number, minute = 0) => new Date(2026, 2, tag, stunde, minute).getTime()
const wert = (id: string, zeit: number, w: number): EimerWert => ({ id, zeit, wert: w })

test('ein neuer Tipp innerhalb von 10 Minuten ersetzt den alten', () => {
  const erster = eimerTipp([], 7, um(10, 9))
  expect(eimerTipp([erster], 4, um(10, 9, 9))).toEqual({ ...erster, wert: 4 })
})

test('nach 10 Minuten zählt ein Tipp als neuer Eintrag', () => {
  const erster = eimerTipp([], 7, um(10, 9))
  const zweiter = eimerTipp([erster], 4, um(10, 9, 10))
  expect(zweiter.id).not.toBe(erster.id)
  expect(zweiter).toMatchObject({ wert: 4, zeit: um(10, 9, 10) })
  expect(geradeEingetragen([erster], um(10, 9, 10))).toBeUndefined()
})

test('gilt auch bei leicht veralteter Anzeigezeit, und der jüngste Eintrag gewinnt', () => {
  const a = wert('a', um(10, 9), 7)
  const b = wert('b', um(10, 9, 11), 4)
  expect(geradeEingetragen([a], um(10, 8, 59))).toBe(a)
  expect(geradeEingetragen([b, a], um(10, 9, 9))).toBe(b)
})

test('der Verlauf zeigt 14 Tage mit dem höchsten Wert, Lücken bleiben leer', () => {
  const v = verlauf(
    [wert('a', um(20, 9), 3), wert('b', um(20, 15), 8), wert('c', um(20, 20), 5), wert('d', um(18, 9), 2), wert('alt', um(6, 9), 10)],
    '2026-03-20',
  )
  expect(v).toHaveLength(14)
  expect(v[0]).toEqual({ tag: '2026-03-07', wert: null })
  expect(v.slice(-3)).toEqual([
    { tag: '2026-03-18', wert: 2 },
    { tag: '2026-03-19', wert: null },
    { tag: '2026-03-20', wert: 8 },
  ])
})

test('ein Eintrag um 2 Uhr nachts zählt zum Vortag', () => {
  expect(verlauf([wert('a', um(20, 2), 9)], '2026-03-20').slice(-2).map((t) => t.wert)).toEqual([9, null])
})
