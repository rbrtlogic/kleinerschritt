export function Start() {
  return (
    <main className="start">
      <a className="gross haupt" href="#/haengen">
        Ich hänge
      </a>
      <a className="gross" href="#/abend">
        Abendabgleich
      </a>
      <a className="gross" href="#/situation">
        Situation
      </a>
      <a className="symbol zahnrad" href="#/einstellungen" aria-label="Einstellungen">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
          <circle cx="16" cy="7" r="2.5" />
          <circle cx="8" cy="17" r="2.5" />
        </svg>
      </a>
    </main>
  )
}
