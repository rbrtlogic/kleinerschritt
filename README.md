# Jetzt

Eine kleine App für das Handy: **Ich hänge**, **Abendabgleich**, **Situation**.
Alle Daten bleiben auf dem Gerät. Kein Server, kein Login, kein Tracking.

## Online stellen (einmalig, GitHub Pages)

1. **Repo öffentlich stellen:** *Settings → General*, ganz unten *Change visibility → Public*.
   Öffentlich wird nur der Code, nie deine Daten.
2. **Pages einschalten:** *Settings → Pages*, bei *Source* **GitHub Actions** wählen.
3. **Starten:** *Actions → Testen und veröffentlichen → Run workflow*.
4. Nach ein bis zwei Minuten steht die Adresse unter *Settings → Pages*:
   `https://<konto>.github.io/<repo>/`

Danach geht jede Änderung am Haupt-Branch von selbst online.

## Auf dem Handy installieren

**Erst installieren, dann benutzen.** Auf dem iPhone hat die installierte App einen eigenen Speicher,
getrennt von Safari.

- **iPhone:** Adresse in **Safari** öffnen → Teilen → *Zum Home-Bildschirm* → *Hinzufügen*.
- **Android:** Adresse in **Chrome** öffnen → Menü ⋮ → *App installieren* (oder *Zum Startbildschirm hinzufügen*).

Öffne die App danach einmal mit Internet. Ab dann startet sie auch im Flugmodus.
Neue Versionen lädt sie still im Hintergrund, sie gelten ab dem nächsten vollständigen Neustart der App.

## Claude fragen

Der Knopf öffnet das Teilen-Menü. Wähle dort Claude. Fehlt Claude in der Liste, nimm *Kopieren* und setze den Text
in Claude ein. Kopiere die Antwort, geh zurück in die App und tippe auf *Einfügen*.

## Daten sichern

*Einstellungen → Daten exportieren* speichert alles in eine JSON-Datei. *Daten importieren* ersetzt alles in der App
durch den Inhalt der Datei. Nötig ist das bei neuem Handy, neuer Adresse oder bevor du die App löschst:
Mit der App verschwinden auch ihre Daten.

## Entwickeln

```sh
npm install
npm run dev           # lokal starten
npm test              # Datenlogik und Timer
npm run test:ablauf   # Abläufe im Browser, 360 px breit (einmalig vorher: npx playwright install chromium)
```
