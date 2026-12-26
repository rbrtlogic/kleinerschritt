import { expect, test } from 'vitest'
import { frageText } from '../../src/logik/frage'
import { alsUhr, DAUER_MS, restzeit } from '../../src/logik/timer'

const start = 1_773_000_000_000
const minuten = (n: number) => n * 60_000

test('die Restzeit folgt allein aus Startzeit und Uhrzeit', () => {
  expect(restzeit(start, start)).toBe(DAUER_MS)
  expect(restzeit(start, start + minuten(6))).toBe(minuten(9))
  expect(restzeit(start, start + minuten(15) - 1)).toBe(1)
})

test('nach Ablauf bleibt die Restzeit bei null, auch Tage später', () => {
  expect(restzeit(start, start + minuten(15))).toBe(0)
  expect(restzeit(start, start + minuten(60 * 48))).toBe(0)
})

test('eine zurückgestellte Uhr ergibt nie mehr als 15 Minuten', () => {
  expect(restzeit(start, start - minuten(60))).toBe(DAUER_MS)
})

test('die Anzeige zeigt 0:00 erst, wenn die Zeit um ist', () => {
  expect(alsUhr(DAUER_MS)).toBe('15:00')
  expect(alsUhr(DAUER_MS - 1000)).toBe('14:59')
  expect(alsUhr(minuten(1))).toBe('1:00')
  expect(alsUhr(9_000)).toBe('0:09')
  expect(alsUhr(1)).toBe('0:01')
  expect(alsUhr(0)).toBe('0:00')
})

test('die Frage an Claude hat genau den vereinbarten Wortlaut', () => {
  const erwartet =
    'Ich hänge an: Steuer machen. Nenne mir genau EINEN nächsten Schritt: körperlich ausführbar, höchstens 15 Minuten, ein Satz. Keine Liste, keine Erklärung.'
  expect(frageText('Steuer machen')).toBe(erwartet)
  expect(frageText('  Steuer machen. \n')).toBe(erwartet)
})
