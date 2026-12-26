import { useEffect, useState } from 'react'

export type Seite = '' | 'haengen' | 'abend' | 'situation' | 'einstellungen'

const lies = () => window.location.hash.replace(/^#\/?/, '') as Seite

export function useSeite(): Seite {
  const [seite, setSeite] = useState(lies)
  useEffect(() => {
    const neu = () => {
      setSeite(lies())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', neu)
    return () => window.removeEventListener('hashchange', neu)
  }, [])
  return seite
}

/** Ersetzt den Verlaufseintrag, damit die Zurück-Taste nicht im Kreis führt. */
export function zumStart(): void {
  window.location.replace('#/')
}
