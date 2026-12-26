export const DAUER_MS = 15 * 60 * 1000

/**
 * Restzeit aus dem gespeicherten Startzeitpunkt. Es wird nichts heruntergezählt,
 * darum stimmt der Wert auch nach Bildschirmsperre oder Neustart.
 */
export function restzeit(gestartet: number, jetzt: number): number {
  return Math.min(DAUER_MS, Math.max(0, gestartet + DAUER_MS - jetzt))
}

/** "14:59". Aufgerundet, damit 0:00 erst erscheint, wenn die Zeit wirklich um ist. */
export function alsUhr(ms: number): string {
  const sekunden = Math.ceil(ms / 1000)
  return `${Math.floor(sekunden / 60)}:${String(sekunden % 60).padStart(2, '0')}`
}
