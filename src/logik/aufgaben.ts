import { TAGESZEITEN, type Aufgabe, type Tageszeit } from './typen'
import { tagPlus } from './zeit'

export type Wahl = 'erledigt' | 'morgen' | 'parken' | 'streichen'

/** So viele Aufgaben lassen sich pro Durchgang für morgen ergänzen. */
export const HOECHSTENS_NEU = 3

const reihenfolge = (a: Aufgabe, b: Aufgabe) =>
  TAGESZEITEN.indexOf(a.tageszeit) - TAGESZEITEN.indexOf(b.tageszeit) ||
  a.tag.localeCompare(b.tag) ||
  a.titel.localeCompare(b.titel, 'de')

/** Offene Aufgaben von heute. Liegengebliebenes von früheren Tagen gehört einfach dazu. */
export function faellige(aufgaben: Aufgabe[], heute: string): Aufgabe[] {
  return aufgaben.filter((a) => a.status === 'offen' && a.tag <= heute).sort(reihenfolge)
}

export function offeneAm(aufgaben: Aufgabe[], tag: string): Aufgabe[] {
  return aufgaben.filter((a) => a.status === 'offen' && a.tag === tag).sort(reihenfolge)
}

export function geparkte(aufgaben: Aufgabe[]): Aufgabe[] {
  return aufgaben.filter((a) => a.status === 'geparkt').sort((a, b) => a.titel.localeCompare(b.titel, 'de'))
}

export function entscheide(aufgabe: Aufgabe, wahl: Wahl, heute: string): Aufgabe {
  switch (wahl) {
    case 'erledigt':
      return { ...aufgabe, status: 'erledigt' }
    case 'morgen':
      return { ...aufgabe, status: 'offen', tag: tagPlus(heute, 1) }
    case 'parken':
      return { ...aufgabe, status: 'geparkt' }
    case 'streichen':
      return { ...aufgabe, status: 'gestrichen' }
  }
}

export function neueAufgabe(titel: string, tag: string, tageszeit: Tageszeit): Aufgabe {
  return { id: crypto.randomUUID(), titel: titel.trim(), tag, tageszeit, status: 'offen' }
}
