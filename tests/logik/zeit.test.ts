import { expect, test } from 'vitest'
import { istTag, tagPlus, tagVon } from '../../src/logik/zeit'

const um = (...t: [number, number, number, number, number]) => new Date(t[0], t[1] - 1, t[2], t[3], t[4]).getTime()

test('der Tag wechselt um 4 Uhr, nicht um Mitternacht', () => {
  expect(tagVon(um(2026, 3, 10, 23, 59))).toBe('2026-03-10')
  expect(tagVon(um(2026, 3, 11, 0, 30))).toBe('2026-03-10')
  expect(tagVon(um(2026, 3, 11, 3, 59))).toBe('2026-03-10')
  expect(tagVon(um(2026, 3, 11, 4, 0))).toBe('2026-03-11')
})

test('Silvesternacht zählt noch zum alten Jahr', () => {
  expect(tagVon(um(2027, 1, 1, 1, 0))).toBe('2026-12-31')
})

test('Tage zählen über Monatsende, Schaltjahr und Zeitumstellung', () => {
  expect(tagPlus('2026-12-31', 1)).toBe('2027-01-01')
  expect(tagPlus('2028-02-28', 1)).toBe('2028-02-29')
  expect(tagPlus('2026-03-28', 1)).toBe('2026-03-29')
  expect(tagPlus('2026-03-29', 1)).toBe('2026-03-30')
  expect(tagPlus('2026-10-25', 1)).toBe('2026-10-26')
  expect(tagPlus('2026-03-01', -1)).toBe('2026-02-28')
})

test('erkennt ungültige Tage', () => {
  expect(istTag('2026-02-28')).toBe(true)
  expect(istTag('2026-02-30')).toBe(false)
  expect(istTag('28.02.2026')).toBe(false)
  expect(istTag(20260228)).toBe(false)
})
