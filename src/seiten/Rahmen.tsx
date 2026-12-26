import type { ReactNode } from 'react'
import { zumStart } from '../navigation'

export function Rahmen({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <main className="seite">
      <header className="kopf">
        <button type="button" className="symbol" aria-label="Zurück zum Start" onClick={zumStart}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1>{titel}</h1>
      </header>
      {children}
    </main>
  )
}
