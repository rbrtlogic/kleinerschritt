import { eimerTipp, geradeEingetragen, VERLAUF_TAGE, verlauf } from '../logik/eimer'
import type { EimerWert } from '../logik/typen'
import { tagLang, tagVon } from '../logik/zeit'
import { useSpeicher } from '../speicher'
import { useJetzt } from '../uhr'
import { Rahmen } from './Rahmen'

const STUFEN = Array.from({ length: 10 }, (_, i) => i + 1)

const FRAGEN = [
  ['Sache', 'Geht es um den Inhalt? Den kann ich klären oder ändern.'],
  ['Kontext', 'Zeitdruck, Stimmung, Rollen? Meist nicht in meiner Hand.'],
  ['Ich', 'Nur bei klaren Belegen. Woher weiß ich das gerade?'],
] as const

const SAETZE = [
  'Verstehe ich richtig, dass …?',
  'Darüber denke ich kurz nach.',
  'Ich notiere mir das und komme darauf zurück.',
]

export function Situation() {
  return (
    <Rahmen titel="Situation">
      <Eimer />
      <section className="karte">
        <h2>Sache? Kontext? Ich?</h2>
        <dl className="fragen">
          {FRAGEN.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="saetze" aria-label="Drei Sätze">
        {SAETZE.map((satz) => (
          <p key={satz} className="karte satz">
            „{satz}“
          </p>
        ))}
      </section>
    </Rahmen>
  )
}

function Eimer() {
  const { daten, sichereEimer } = useSpeicher()
  const jetzt = useJetzt(30_000)
  const gewaehlt = geradeEingetragen(daten.eimer, jetzt)?.wert

  return (
    <section className="karte">
      <h2 id="eimer">Wie voll ist mein Kopf?</h2>
      <div className="stufen" role="group" aria-labelledby="eimer">
        {STUFEN.map((stufe) => (
          <button
            key={stufe}
            type="button"
            className="wahl"
            aria-pressed={gewaehlt === stufe}
            onClick={() => sichereEimer(eimerTipp(daten.eimer, stufe, Date.now()))}
          >
            {stufe}
          </button>
        ))}
      </div>
      <details>
        <summary>Verlauf</summary>
        <Verlauf werte={daten.eimer} heute={tagVon(jetzt)} />
      </details>
    </section>
  )
}

function Verlauf({ werte, heute }: { werte: EimerWert[]; heute: string }) {
  return (
    <figure className="verlauf">
      <figcaption className="leise klein">Höchster Wert je Tag, letzte {VERLAUF_TAGE} Tage</figcaption>
      <ol>
        {verlauf(werte, heute).map(({ tag, wert }) => (
          <li key={tag}>
            <span className="nur-vorlesen">
              {tagLang(tag)}: {wert ?? 'kein Eintrag'}
            </span>
            <span className="balkenwert" aria-hidden="true">
              {wert}
            </span>
            <span className="balken" aria-hidden="true" style={{ height: `${(wert ?? 0) * 10}px` }} />
            <span className={tag === heute ? 'tageszahl heute' : 'tageszahl'} aria-hidden="true">
              {Number(tag.slice(-2))}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
