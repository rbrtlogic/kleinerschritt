import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as db from './db'
import type { Aufgabe, Daten, EimerWert, Haenger } from './logik/typen'

interface Speicher {
  daten: Daten
  sichereAufgabe(aufgabe: Aufgabe): void
  sichereEimer(wert: EimerWert): void
  aendereHaenger(teil: Partial<Haenger>): void
  ersetzeAlles(daten: Daten): Promise<void>
}

const Kontext = createContext<Speicher | null>(null)

export function useSpeicher(): Speicher {
  const s = useContext(Kontext)
  if (!s) throw new Error('SpeicherAnbieter fehlt')
  return s
}

const ersetzeOderErgaenze = <T extends { id: string }>(liste: T[], neu: T): T[] =>
  liste.some((e) => e.id === neu.id) ? liste.map((e) => (e.id === neu.id ? neu : e)) : [...liste, neu]

/** Hält alle Daten im Arbeitsspeicher und schreibt jede Änderung sofort in die IndexedDB. */
export function SpeicherAnbieter({ children }: { children: ReactNode }) {
  const [daten, setDaten] = useState<Daten | null>(null)
  const [fehler, setFehler] = useState<string | null>(null)
  const aktuell = useRef<Daten | null>(null)
  const verbindung = useRef<db.Datenbank | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        verbindung.current = await db.oeffneDb()
        aktuell.current = await db.ladeAlles(verbindung.current)
        setDaten(aktuell.current)
        // Bittet den Browser, die Daten nicht von selbst aufzuräumen.
        await navigator.storage?.persist?.().catch(() => false)
      } catch {
        setFehler('Der Speicher lässt sich nicht öffnen. Schließ die App und öffne sie neu.')
      }
    })()
  }, [])

  const aktionen = useMemo(() => {
    const uebernimm = (neu: Daten) => {
      aktuell.current = neu
      setDaten(neu)
    }
    const schreibe = (vorgang: Promise<void>) => {
      vorgang.then(
        () => setFehler(null),
        () => setFehler('Speichern hat nicht geklappt. Schließ die App und öffne sie neu.'),
      )
    }
    return {
      sichereAufgabe(aufgabe: Aufgabe) {
        const d = aktuell.current!
        uebernimm({ ...d, aufgaben: ersetzeOderErgaenze(d.aufgaben, aufgabe) })
        schreibe(db.speichereAufgabe(verbindung.current!, aufgabe))
      },
      sichereEimer(wert: EimerWert) {
        const d = aktuell.current!
        uebernimm({ ...d, eimer: ersetzeOderErgaenze(d.eimer, wert) })
        schreibe(db.speichereEimer(verbindung.current!, wert))
      },
      aendereHaenger(teil: Partial<Haenger>) {
        const d = aktuell.current!
        const haenger = { ...d.haenger, ...teil }
        uebernimm({ ...d, haenger })
        schreibe(db.speichereHaenger(verbindung.current!, haenger))
      },
      async ersetzeAlles(neu: Daten) {
        await db.ersetzeAlles(verbindung.current!, neu)
        uebernimm(neu)
      },
    }
  }, [])

  return (
    <>
      {fehler && (
        <p className="hinweis fehler" role="alert">
          {fehler}
        </p>
      )}
      {daten && <Kontext.Provider value={{ daten, ...aktionen }}>{children}</Kontext.Provider>}
    </>
  )
}
