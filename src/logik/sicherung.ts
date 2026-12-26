import { istTag } from './zeit'
import { STATUS, TAGESZEITEN, type Aufgabe, type Daten, type EimerWert, type Haenger } from './typen'

const KENNUNG = 'jetzt'
const VERSION = 1

export function erstelleSicherung(daten: Daten, jetzt: number): string {
  const { aufgaben, haenger, eimer } = daten
  return JSON.stringify(
    { app: KENNUNG, version: VERSION, exportiert: new Date(jetzt).toISOString(), aufgaben, haenger, eimer },
    null,
    2,
  )
}

type Objekt = Record<string, unknown>
const istObjekt = (w: unknown): w is Objekt => typeof w === 'object' && w !== null && !Array.isArray(w)
const istZeit = (w: unknown): w is number =>
  typeof w === 'number' && Number.isFinite(w) && !Number.isNaN(new Date(w).getTime())
const istId = (w: unknown): w is string => typeof w === 'string' && w !== ''

export class SicherungFehler extends Error {}

const BESCHAEDIGT = 'Die Datei ist beschädigt. Es wurde nichts geändert.'

function pruefe(bedingung: boolean): asserts bedingung {
  if (!bedingung) throw new SicherungFehler(BESCHAEDIGT)
}

function leseAufgabe(w: unknown): Aufgabe {
  pruefe(istObjekt(w))
  const { id, titel, tag, tageszeit, status } = w
  pruefe(istId(id) && typeof titel === 'string' && istTag(tag))
  const zeit = TAGESZEITEN.find((t) => t === tageszeit)
  const stand = STATUS.find((s) => s === status)
  pruefe(zeit !== undefined && stand !== undefined)
  return { id, titel, tag, tageszeit: zeit, status: stand }
}

function leseHaenger(w: unknown): Haenger {
  pruefe(istObjekt(w))
  const { woran, schritt, gestartet } = w
  pruefe(typeof woran === 'string' && typeof schritt === 'string' && (gestartet === null || istZeit(gestartet)))
  return { woran, schritt, gestartet }
}

function leseEimer(w: unknown): EimerWert {
  pruefe(istObjekt(w))
  const { id, zeit, wert } = w
  pruefe(istId(id) && istZeit(zeit))
  pruefe(typeof wert === 'number' && Number.isInteger(wert) && wert >= 1 && wert <= 10)
  return { id, zeit, wert }
}

/** Liest eine Sicherung und prüft sie vollständig. Wirft SicherungFehler, bevor irgendetwas geändert wird. */
export function leseSicherung(text: string): Daten {
  let roh: unknown
  try {
    roh = JSON.parse(text)
  } catch {
    throw new SicherungFehler('Das ist keine lesbare Sicherung. Es wurde nichts geändert.')
  }
  if (!istObjekt(roh) || roh.app !== KENNUNG) {
    throw new SicherungFehler('Die Datei stammt nicht aus dieser App. Es wurde nichts geändert.')
  }
  if (roh.version !== VERSION) {
    throw new SicherungFehler('Die Datei kommt aus einer anderen App-Version. Es wurde nichts geändert.')
  }
  pruefe(Array.isArray(roh.aufgaben) && Array.isArray(roh.eimer))
  const daten: Daten = {
    aufgaben: roh.aufgaben.map(leseAufgabe),
    haenger: leseHaenger(roh.haenger),
    eimer: roh.eimer.map(leseEimer),
  }
  for (const liste of [daten.aufgaben, daten.eimer]) {
    pruefe(new Set(liste.map((e) => e.id)).size === liste.length)
  }
  return daten
}
