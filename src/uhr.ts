import { useEffect, useState } from 'react'

/** Aktuelle Uhrzeit, neu im angegebenen Takt und sofort beim Zurückkehren in die App. */
export function useJetzt(taktMs: number): number {
  const [jetzt, setJetzt] = useState(Date.now)
  useEffect(() => {
    const neu = () => setJetzt(Date.now())
    const takt = setInterval(neu, taktMs)
    document.addEventListener('visibilitychange', neu)
    return () => {
      clearInterval(takt)
      document.removeEventListener('visibilitychange', neu)
    }
  }, [taktMs])
  return jetzt
}
