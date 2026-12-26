/** Der Text für "Claude fragen". */
export function frageText(woran: string): string {
  const eingabe = woran.trim().replace(/[.\s]+$/, '')
  return `Ich hänge an: ${eingabe}. Nenne mir genau EINEN nächsten Schritt: körperlich ausführbar, höchstens 15 Minuten, ein Satz. Keine Liste, keine Erklärung.`
}
