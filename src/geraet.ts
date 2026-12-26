/**
 * Gibt eine Datei an das Gerät weiter. Auf dem iPhone über das Teilen-Menü ("In Dateien sichern"),
 * weil Downloads in installierten Apps dort unzuverlässig sind. Sonst als normaler Download.
 */
export async function gibDateiWeiter(name: string, inhalt: string): Promise<void> {
  const datei = new File([inhalt], name, { type: 'application/json' })
  const istIos = 'standalone' in navigator
  if (istIos && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei] })
      return
    } catch (e) {
      if (abgebrochen(e)) return
    }
  }
  const adresse = URL.createObjectURL(datei)
  const link = document.createElement('a')
  link.href = adresse
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(adresse), 60_000)
}

export const abgebrochen = (e: unknown): boolean => e instanceof DOMException && e.name === 'AbortError'

export type TeilenErgebnis = 'geteilt' | 'kopiert' | 'gescheitert'

/** Übergibt Text über das Teilen-Menü, ersatzweise in die Zwischenablage. */
export async function teileText(text: string): Promise<TeilenErgebnis> {
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return 'geteilt'
    } catch (e) {
      if (abgebrochen(e)) return 'geteilt'
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'kopiert'
  } catch {
    return 'gescheitert'
  }
}
