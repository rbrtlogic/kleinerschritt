import { useEffect, useRef, useState } from 'react'
import { teileText } from '../geraet'
import { frageText } from '../logik/frage'
import { alsUhr, restzeit } from '../logik/timer'
import { zumStart } from '../navigation'
import { useSpeicher } from '../speicher'
import { Rahmen } from './Rahmen'

export function Haengen() {
  const { haenger } = useSpeicher().daten
  const [zuGross, setZuGross] = useState(false)
  return (
    <Rahmen titel="Ich hänge">
      {haenger.gestartet === null ? (
        <Eingabe zuGross={zuGross} />
      ) : (
        <Timer gestartet={haenger.gestartet} schritt={haenger.schritt} beiNichtGeschafft={() => setZuGross(true)} />
      )}
    </Rahmen>
  )
}

function Eingabe({ zuGross }: { zuGross: boolean }) {
  const { daten, aendereHaenger } = useSpeicher()
  const { woran, schritt } = daten.haenger
  const [meldung, setMeldung] = useState('')
  const [zumKopieren, setZumKopieren] = useState('')
  const schrittFeld = useRef<HTMLTextAreaElement>(null)

  async function frageClaude() {
    const text = frageText(woran)
    setMeldung('')
    setZumKopieren('')
    const ergebnis = await teileText(text)
    if (ergebnis === 'kopiert') setMeldung('Kopiert. Öffne Claude und setze den Text dort ein.')
    if (ergebnis === 'gescheitert') {
      setMeldung('Kopieren ging nicht. Markiere den Text und kopiere ihn selbst:')
      setZumKopieren(text)
    }
  }

  async function fuegeEin() {
    setMeldung('')
    setZumKopieren('')
    let text: string
    try {
      text = (await navigator.clipboard.readText()).trim()
    } catch {
      setMeldung('Das ging nicht. Halte das Feld gedrückt und wähle "Einsetzen".')
      schrittFeld.current?.focus()
      return
    }
    if (!text) setMeldung('Die Zwischenablage ist leer. Kopiere erst die Antwort.')
    else if (text === frageText(woran)) setMeldung('Das ist noch deine Frage. Kopiere erst die Antwort.')
    else aendereHaenger({ schritt: text })
  }

  return (
    <>
      {zuGross && <p>Kein Problem. Nimm einen kleineren Schritt.</p>}
      <div className="feld">
        <label htmlFor="woran">Woran hängst du?</label>
        <textarea id="woran" rows={3} value={woran} onChange={(e) => aendereHaenger({ woran: e.target.value })} />
        <button type="button" className="knopf" disabled={!woran.trim()} onClick={frageClaude}>
          Claude fragen
        </button>
      </div>
      <div className="feld">
        <label htmlFor="schritt">Mein nächster Schritt</label>
        <p id="schritt-hinweis" className="leise">
          Körperlich ausführbar, höchstens 15 Minuten.
        </p>
        <textarea
          id="schritt"
          ref={schrittFeld}
          rows={3}
          aria-describedby="schritt-hinweis"
          value={schritt}
          onChange={(e) => aendereHaenger({ schritt: e.target.value })}
        />
        <button type="button" className="knopf" onClick={fuegeEin}>
          Einfügen
        </button>
      </div>
      <p role="status">{meldung}</p>
      {zumKopieren && <p className="karte markierbar">{zumKopieren}</p>}
      <button
        type="button"
        className="knopf haupt riesig unten"
        disabled={!schritt.trim()}
        onClick={() => aendereHaenger({ gestartet: Date.now() })}
      >
        Los
      </button>
    </>
  )
}

interface TimerProps {
  gestartet: number
  schritt: string
  beiNichtGeschafft(): void
}

function Timer({ gestartet, schritt, beiNichtGeschafft }: TimerProps) {
  const { aendereHaenger } = useSpeicher()
  const rest = restzeit(gestartet, useJetzt())

  return (
    <>
      <div className="mitte">
        <p className="schritt">{schritt}</p>
        <p className="uhr" role="timer">
          {alsUhr(rest)}
        </p>
        <p role="status">{rest === 0 ? 'Die Zeit ist um.' : ''}</p>
      </div>
      <button
        type="button"
        className="knopf haupt riesig"
        onClick={() => {
          aendereHaenger({ woran: '', schritt: '', gestartet: null })
          zumStart()
        }}
      >
        Erledigt
      </button>
      <button
        type="button"
        className="knopf riesig"
        onClick={() => {
          aendereHaenger({ schritt: '', gestartet: null })
          beiNichtGeschafft()
        }}
      >
        Nicht geschafft
      </button>
    </>
  )
}

/** Aktuelle Uhrzeit, viermal pro Sekunde und sofort beim Zurückkehren in die App. */
function useJetzt(): number {
  const [jetzt, setJetzt] = useState(Date.now)
  useEffect(() => {
    const neu = () => setJetzt(Date.now())
    const takt = setInterval(neu, 250)
    document.addEventListener('visibilitychange', neu)
    return () => {
      clearInterval(takt)
      document.removeEventListener('visibilitychange', neu)
    }
  }, [])
  return jetzt
}
