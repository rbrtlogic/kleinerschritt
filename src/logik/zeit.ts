/** Der neue Tag beginnt erst um 4 Uhr. So zählt ein später Abend noch zum alten Tag. */
export const TAGESBEGINN_STUNDE = 4

const zwei = (n: number) => String(n).padStart(2, '0')

function alsTag(d: Date): string {
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`
}

/** Zu welchem Tag gehört dieser Zeitpunkt (Ortszeit)? */
export function tagVon(zeit: number): string {
  const d = new Date(zeit)
  if (d.getHours() < TAGESBEGINN_STUNDE) d.setDate(d.getDate() - 1)
  return alsTag(d)
}

export function tagPlus(tag: string, tage: number): string {
  const d = mittags(tag)
  d.setDate(d.getDate() + tage)
  return alsTag(d)
}

/** Mittags gerechnet, damit die Zeitumstellung keinen Tag verschiebt. */
function mittags(tag: string): Date {
  const [j, m, t] = tag.split('-').map(Number) as [number, number, number]
  return new Date(j, m - 1, t, 12)
}

export function istTag(wert: unknown): wert is string {
  return typeof wert === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(wert) && alsTag(mittags(wert)) === wert
}

/** "Samstag, 26. Dezember" */
export function tagLang(tag: string): string {
  return mittags(tag).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** "26.12." */
export function tagKurz(tag: string): string {
  return mittags(tag).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })
}
