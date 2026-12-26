import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  entscheide,
  faellige,
  geparkte,
  HOECHSTENS_NEU,
  neueAufgabe,
  offeneAm,
  type Wahl,
} from '../logik/aufgaben'
import { TAGESZEITEN, type Aufgabe, type Tageszeit } from '../logik/typen'
import { tagLang, tagPlus, tagVon } from '../logik/zeit'
import { zumStart } from '../navigation'
import { useSpeicher } from '../speicher'
import { Rahmen } from './Rahmen'

// "Morgens" statt "Morgen", damit es nicht mit dem Knopf "Morgen" (nächster Tag) verwechselt wird.
const ZEITNAME: Record<Tageszeit, string> = { morgen: 'Morgens', mittag: 'Mittags', abend: 'Abends' }

const WAHLEN: [Wahl, string][] = [
  ['erledigt', 'Erledigt'],
  ['morgen', 'Morgen'],
  ['parken', 'Parken'],
  ['streichen', 'Streichen'],
]

export function Abend() {
  const heute = useHeute()
  // Der Schlüssel sorgt dafür, dass ein neuer Tag auch bei offener App frisch beginnt.
  return (
    <Rahmen titel="Abendabgleich">
      <Ablauf key={heute} heute={heute} />
    </Rahmen>
  )
}

function Ablauf({ heute }: { heute: string }) {
  const [planen, setPlanen] = useState(false)
  return planen ? <Planen morgen={tagPlus(heute, 1)} heute={heute} /> : <Heute heute={heute} weiter={() => setPlanen(true)} />
}

function Heute({ heute, weiter }: { heute: string; weiter(): void }) {
  const { daten, sichereAufgabe } = useSpeicher()
  // Stand beim Öffnen. Entschiedenes bleibt sichtbar, damit sich ein Vertipper ändern lässt.
  const [liste] = useState(() => faellige(daten.aufgaben, heute))
  const [wahlen, setWahlen] = useState<Record<string, Wahl | undefined>>({})

  function waehle(aufgabe: Aufgabe, wahl: Wahl) {
    const neu = wahlen[aufgabe.id] === wahl ? undefined : wahl
    setWahlen({ ...wahlen, [aufgabe.id]: neu })
    sichereAufgabe(neu ? entscheide(aufgabe, neu, heute) : aufgabe)
  }

  return (
    <>
      <h2>Heute, {tagLang(heute)}</h2>
      {liste.length === 0 && <p>Für heute steht nichts an.</p>}
      <ul className="liste">
        {liste.map((a) => (
          <li key={a.id} className="karte">
            <div>
              <span className="leise klein">{ZEITNAME[a.tageszeit]}</span>
              <p className="titel">{a.titel}</p>
            </div>
            <div className="wahlen" role="group" aria-label={a.titel}>
              {WAHLEN.map(([wahl, name]) => (
                <button
                  key={wahl}
                  type="button"
                  className="wahl"
                  aria-pressed={wahlen[a.id] === wahl}
                  onClick={() => waehle(a, wahl)}
                >
                  {name}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="knopf haupt riesig unten" onClick={weiter}>
        Weiter zu morgen
      </button>
    </>
  )
}

function Planen({ morgen, heute }: { morgen: string; heute: string }) {
  const { daten, sichereAufgabe } = useSpeicher()
  const [titel, setTitel] = useState('')
  const [tageszeit, setTageszeit] = useState<Tageszeit>('morgen')
  const [ergaenzt, setErgaenzt] = useState<string[]>([])

  const geplant = offeneAm(daten.aufgaben, morgen)
  const parkplatz = geparkte(daten.aufgaben)
  const platz = geplant.filter((a) => ergaenzt.includes(a.id)).length < HOECHSTENS_NEU

  function ergaenze(aufgabe: Aufgabe) {
    sichereAufgabe(aufgabe)
    setErgaenzt([...ergaenzt, aufgabe.id])
  }

  function uebernimmTitel() {
    if (!titel.trim()) return
    ergaenze(neueAufgabe(titel, morgen, tageszeit))
    setTitel('')
  }

  function abschicken(e: FormEvent) {
    e.preventDefault()
    uebernimmTitel()
  }

  return (
    <>
      <h2>Morgen, {tagLang(morgen)}</h2>
      {geplant.length > 0 && (
        <ul className="liste" aria-label="Für morgen geplant">
          {geplant.map((a) => (
            <Zeile key={a.id} aufgabe={a}>
              <button
                type="button"
                className="wahl"
                aria-label={`${a.titel} streichen`}
                onClick={() => sichereAufgabe(entscheide(a, 'streichen', heute))}
              >
                Streichen
              </button>
            </Zeile>
          ))}
        </ul>
      )}
      {platz ? (
        <form className="feld" onSubmit={abschicken}>
          <label htmlFor="titel">Was noch? Höchstens drei.</label>
          <input
            id="titel"
            type="text"
            autoComplete="off"
            enterKeyHint="done"
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
          />
          <fieldset className="zeiten">
            <legend className="nur-vorlesen">Tageszeit</legend>
            {TAGESZEITEN.map((t) => (
              <label key={t} className="wahl">
                <input
                  type="radio"
                  name="tageszeit"
                  className="nur-vorlesen"
                  checked={tageszeit === t}
                  onChange={() => setTageszeit(t)}
                />
                {ZEITNAME[t]}
              </label>
            ))}
          </fieldset>
          <button type="submit" className="knopf" disabled={!titel.trim()}>
            Dazu
          </button>
        </form>
      ) : (
        <p>Drei reichen. Mehr braucht morgen nicht.</p>
      )}
      {parkplatz.length > 0 && (
        <details>
          <summary>Geparkt</summary>
          <ul className="liste" aria-label="Geparkt">
            {parkplatz.map((a) => (
              <Zeile key={a.id} aufgabe={a}>
                {platz && (
                  <button
                    type="button"
                    className="wahl"
                    aria-label={`${a.titel} für morgen holen`}
                    onClick={() => ergaenze(entscheide(a, 'morgen', heute))}
                  >
                    Für morgen
                  </button>
                )}
                <button
                  type="button"
                  className="wahl"
                  aria-label={`${a.titel} streichen`}
                  onClick={() => sichereAufgabe(entscheide(a, 'streichen', heute))}
                >
                  Streichen
                </button>
              </Zeile>
            ))}
          </ul>
        </details>
      )}
      <button
        type="button"
        className="knopf haupt riesig unten"
        onClick={() => {
          // Schon Getipptes geht nicht verloren, auch wenn "Dazu" vergessen wurde.
          uebernimmTitel()
          zumStart()
        }}
      >
        Fertig
      </button>
    </>
  )
}

function Zeile({ aufgabe, children }: { aufgabe: Aufgabe; children: ReactNode }) {
  return (
    <li className="zeile">
      <div className="zeilentext">
        <span className="leise klein">{ZEITNAME[aufgabe.tageszeit]}</span>
        <p>{aufgabe.titel}</p>
      </div>
      {children}
    </li>
  )
}

/** Der heutige Tag, neu bestimmt, sobald die App wieder in den Vordergrund kommt. */
function useHeute(): string {
  const [heute, setHeute] = useState(() => tagVon(Date.now()))
  useEffect(() => {
    const neu = () => setHeute(tagVon(Date.now()))
    document.addEventListener('visibilitychange', neu)
    return () => document.removeEventListener('visibilitychange', neu)
  }, [])
  return heute
}
