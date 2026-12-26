import { expect, test } from 'vitest'
import { entscheide, faellige, geparkte, neueAufgabe, offeneAm } from '../../src/logik/aufgaben'
import type { Aufgabe } from '../../src/logik/typen'

const heute = '2026-12-31'
const auf = (id: string, teil: Partial<Aufgabe> = {}): Aufgabe => ({
  id,
  titel: id,
  tag: heute,
  tageszeit: 'mittag',
  status: 'offen',
  ...teil,
})
const ids = (liste: Aufgabe[]) => liste.map((a) => a.id)

test('heute zeigt offene Aufgaben von heute und früher, sortiert nach Tageszeit', () => {
  const liste = [
    auf('abends', { tageszeit: 'abend' }),
    auf('früher', { tag: '2026-12-28' }),
    auf('morgens', { tageszeit: 'morgen' }),
    auf('zukunft', { tag: '2027-01-01' }),
    auf('fertig', { status: 'erledigt' }),
    auf('weg', { status: 'gestrichen' }),
  ]
  expect(ids(faellige(liste, heute))).toEqual(['morgens', 'früher', 'abends'])
})

test('Geparktes taucht nie von selbst auf, egal wie viel Zeit vergeht', () => {
  const liste = [entscheide(auf('a'), 'parken', heute)]
  for (const tag of [heute, '2027-01-01', '2030-01-01']) {
    expect(faellige(liste, tag)).toEqual([])
    expect(offeneAm(liste, tag)).toEqual([])
  }
  expect(ids(geparkte(liste))).toEqual(['a'])
})

test('jede Wahl ändert nur Status oder Tag', () => {
  const a = auf('a', { tag: '2026-12-20' })
  expect(entscheide(a, 'erledigt', heute)).toEqual({ ...a, status: 'erledigt' })
  expect(entscheide(a, 'morgen', heute)).toEqual({ ...a, tag: '2027-01-01' })
  expect(entscheide(a, 'parken', heute)).toEqual({ ...a, status: 'geparkt' })
  expect(entscheide(a, 'streichen', heute)).toEqual({ ...a, status: 'gestrichen' })
})

test('Geparktes lässt sich für morgen holen', () => {
  const geholt = entscheide(auf('a', { status: 'geparkt' }), 'morgen', heute)
  expect(ids(offeneAm([geholt], '2027-01-01'))).toEqual(['a'])
})

test('neue Aufgaben sind offen und haben einen sauberen Titel', () => {
  expect(neueAufgabe('  Müll ', heute, 'abend')).toMatchObject({
    titel: 'Müll',
    tag: heute,
    tageszeit: 'abend',
    status: 'offen',
  })
})
