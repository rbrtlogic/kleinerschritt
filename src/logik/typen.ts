export const TAGESZEITEN = ['morgen', 'mittag', 'abend'] as const
export type Tageszeit = (typeof TAGESZEITEN)[number]

export const STATUS = ['offen', 'erledigt', 'geparkt', 'gestrichen'] as const
export type Status = (typeof STATUS)[number]

export interface Aufgabe {
  id: string
  titel: string
  /** Kalendertag als JJJJ-MM-TT. */
  tag: string
  tageszeit: Tageszeit
  status: Status
}

/** Es gibt immer genau einen aktuellen Hänger, keine Liste. */
export interface Haenger {
  woran: string
  schritt: string
  /** Startzeitpunkt des Timers in Millisekunden, null = Timer läuft nicht. */
  gestartet: number | null
}

export interface EimerWert {
  id: string
  /** Zeitpunkt in Millisekunden. */
  zeit: number
  /** 1 bis 10. */
  wert: number
}

export interface Daten {
  aufgaben: Aufgabe[]
  haenger: Haenger
  eimer: EimerWert[]
}

export const LEERER_HAENGER: Haenger = { woran: '', schritt: '', gestartet: null }

export function leereDaten(): Daten {
  return { aufgaben: [], haenger: LEERER_HAENGER, eimer: [] }
}
