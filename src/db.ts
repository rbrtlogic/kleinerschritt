import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { LEERER_HAENGER, type Aufgabe, type Daten, type EimerWert, type Haenger } from './logik/typen'

interface Schema extends DBSchema {
  aufgaben: { key: string; value: Aufgabe }
  eimer: { key: string; value: EimerWert }
  haenger: { key: string; value: Haenger }
}

const AKTUELL = 'aktuell'

export type Datenbank = IDBPDatabase<Schema>

export function oeffneDb(name = 'jetzt'): Promise<Datenbank> {
  return openDB<Schema>(name, 1, {
    upgrade(db) {
      db.createObjectStore('aufgaben', { keyPath: 'id' })
      db.createObjectStore('eimer', { keyPath: 'id' })
      db.createObjectStore('haenger')
    },
  })
}

export async function ladeAlles(db: Datenbank): Promise<Daten> {
  const tx = db.transaction(['aufgaben', 'eimer', 'haenger'])
  const [aufgaben, eimer, haenger] = await Promise.all([
    tx.objectStore('aufgaben').getAll(),
    tx.objectStore('eimer').getAll(),
    tx.objectStore('haenger').get(AKTUELL),
  ])
  return { aufgaben, eimer, haenger: haenger ?? LEERER_HAENGER }
}

export async function speichereAufgabe(db: Datenbank, aufgabe: Aufgabe): Promise<void> {
  await db.put('aufgaben', aufgabe)
}

export async function speichereEimer(db: Datenbank, wert: EimerWert): Promise<void> {
  await db.put('eimer', wert)
}

export async function speichereHaenger(db: Datenbank, haenger: Haenger): Promise<void> {
  await db.put('haenger', haenger, AKTUELL)
}

/** Ersetzt alles in einer einzigen Transaktion: Entweder klappt alles, oder es bleibt, wie es war. */
export async function ersetzeAlles(db: Datenbank, daten: Daten): Promise<void> {
  const tx = db.transaction(['aufgaben', 'eimer', 'haenger'], 'readwrite')
  // Einzelne Fehler brechen die ganze Transaktion ab, deshalb zählt am Ende nur tx.done.
  const ignoriere = () => {}
  tx.done.catch(ignoriere)
  try {
    const aufgaben = tx.objectStore('aufgaben')
    const eimer = tx.objectStore('eimer')
    aufgaben.clear().catch(ignoriere)
    eimer.clear().catch(ignoriere)
    for (const a of daten.aufgaben) aufgaben.put(a).catch(ignoriere)
    for (const e of daten.eimer) eimer.put(e).catch(ignoriere)
    tx.objectStore('haenger').put(daten.haenger, AKTUELL).catch(ignoriere)
  } catch (e) {
    // Lässt sich ein Eintrag gar nicht erst einreihen, muss das Löschen zurückgenommen werden.
    tx.abort()
    throw e
  }
  await tx.done
}
