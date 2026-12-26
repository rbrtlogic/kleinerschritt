import { useRef, useState } from 'react'
import { gibDateiWeiter } from '../geraet'
import { erstelleSicherung, leseSicherung, SicherungFehler } from '../logik/sicherung'
import type { Daten } from '../logik/typen'
import { tagVon } from '../logik/zeit'
import { useSpeicher } from '../speicher'
import { Rahmen } from './Rahmen'

export function Einstellungen() {
  const { daten, ersetzeAlles } = useSpeicher()
  const [meldung, setMeldung] = useState('')
  const [neu, setNeu] = useState<Daten | null>(null)
  const dateiwahl = useRef<HTMLInputElement>(null)

  async function exportiere() {
    const jetzt = Date.now()
    await gibDateiWeiter(`jetzt-sicherung-${tagVon(jetzt)}.json`, erstelleSicherung(daten, jetzt))
  }

  async function waehle(datei: File | undefined) {
    if (!datei) return
    setMeldung('')
    setNeu(null)
    try {
      setNeu(leseSicherung(await datei.text()))
    } catch (e) {
      setMeldung(
        e instanceof SicherungFehler ? e.message : 'Die Datei lässt sich nicht öffnen. Es wurde nichts geändert.',
      )
    }
  }

  async function importiere(ersatz: Daten) {
    setNeu(null)
    try {
      await ersetzeAlles(ersatz)
      setMeldung('Fertig. Deine Daten sind wieder da.')
    } catch {
      setMeldung('Der Import hat nicht geklappt. Es wurde nichts geändert.')
    }
  }

  return (
    <Rahmen titel="Einstellungen">
      <p>Deine Daten liegen nur auf diesem Gerät.</p>
      <button type="button" className="knopf" onClick={exportiere}>
        Daten exportieren
      </button>
      <button type="button" className="knopf" onClick={() => dateiwahl.current?.click()}>
        Daten importieren
      </button>
      <input
        ref={dateiwahl}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          void waehle(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {neu && (
        <section className="karte" aria-label="Import bestätigen">
          <p>Der Import ersetzt alles, was jetzt in der App ist.</p>
          <div className="reihe">
            <button type="button" className="knopf haupt" onClick={() => importiere(neu)}>
              Ersetzen
            </button>
            <button type="button" className="knopf" onClick={() => setNeu(null)}>
              Abbrechen
            </button>
          </div>
        </section>
      )}
      <p role="status">{meldung}</p>
    </Rahmen>
  )
}
