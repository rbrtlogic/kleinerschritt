import type { EimerWert } from './typen'
import { tagPlus, tagVon } from './zeit'

const KORREKTUR_MS = 10 * 60 * 1000
export const VERLAUF_TAGE = 14

/**
 * Der jüngste Eintrag, den ein weiterer Tipp noch korrigieren würde.
 * Der Eintrag darf etwas neuer sein als "jetzt", weil die Anzeige ihre Uhrzeit nur im Takt erneuert.
 */
export function geradeEingetragen(werte: EimerWert[], jetzt: number): EimerWert | undefined {
  return werte
    .filter((w) => Math.abs(jetzt - w.zeit) < KORREKTUR_MS)
    .reduce<EimerWert | undefined>((a, b) => (a && a.zeit > b.zeit ? a : b), undefined)
}

/** Ein Tipp auf 1 bis 10. Innerhalb von 10 Minuten ersetzt er den vorigen, Zeitpunkt bleibt der erste. */
export function eimerTipp(werte: EimerWert[], wert: number, jetzt: number): EimerWert {
  const vorhanden = geradeEingetragen(werte, jetzt)
  return vorhanden ? { ...vorhanden, wert } : { id: crypto.randomUUID(), zeit: jetzt, wert }
}

export interface VerlaufTag {
  tag: string
  /** Höchster Wert des Tages, null = kein Eintrag. */
  wert: number | null
}

/** Die letzten 14 Tage, ältester zuerst, heute zuletzt. */
export function verlauf(werte: EimerWert[], heute: string): VerlaufTag[] {
  const hoechster = new Map<string, number>()
  for (const w of werte) {
    const tag = tagVon(w.zeit)
    hoechster.set(tag, Math.max(w.wert, hoechster.get(tag) ?? 0))
  }
  return Array.from({ length: VERLAUF_TAGE }, (_, i) => {
    const tag = tagPlus(heute, i - VERLAUF_TAGE + 1)
    return { tag, wert: hoechster.get(tag) ?? null }
  })
}
