# Nearby-Coming-Soon
Öffentliche Coming-Soon-Seite von Nearby (nearby-switzerland.ch).

## Vorschaubild für geteilte Links

`public/og-nearby.jpg` (1200 × 630) ist das Bild, das WhatsApp, LinkedIn und Co. zeigen, wenn jemand
den Link teilt: Markengrün mit schwarzem N. Neu erzeugen mit `node scripts/og-bild.cjs` (braucht
Playwright, lokal). Das frühere Foto mit dem N auf der Blumenwiese wird nicht mehr verwendet.
Ändert sich das Bild, auch den Dateinamen ändern und in `src/app/layout.tsx` nachziehen — Netzwerke
merken sich Vorschaubilder nach Adresse.

## Desktop-App (Ordner `desktop/`)

Nearby gibt es auch als Programm für Mac und Windows (`Nearby-mac.dmg`, `Nearby-Setup.exe`). Der Ordner `desktop/`
enthält die kleine Programm-Hülle (Electron); GitHub Actions («Desktop-App bauen») baut daraus die Dateien und legt sie
unter **Releases** ab. Sie liegen in diesem öffentlichen Repository, damit der Download ohne Anmeldung geht: Die
Nearby-Webseite leitet mit `/download/mac` und `/download/windows` hierher. Mit der Startseite hat das nichts zu tun;
Genaueres steht in `desktop/README.md`.

## Pläne, Preise und Bedingungen (Kopie der Webseite)

Der Preisblock im Abschnitt «Für Unternehmen» (`src/components/Preise.tsx`) liest alle Zahlen und Funktionen aus
`src/lib/plaene.ts`. Das ist eine Kopie von `src/lib/plaene.ts` der Webseite (Repository nearby-launch): Preise, Jahrespreise,
Post-Limits und die Funktionen je Plan müssen hier dasselbe sagen wie dort und wie die AGB der Webseite (Artikel «Pläne, Preise und
Laufzeit»). Ändert sich dort etwas, ändert es sich hier mit, bis diese Seite von der Webseite abgelöst wird. Dasselbe gilt für die
Texte zu Funktionen auf der Startseite: Was dort steht, muss es auf der Webseite geben («Nur bewerben, was es gibt»).

## Datenschutz

`/datenschutz` beschreibt, was diese Seite erhebt: die Warteliste (Name, E-Mail, Rolle, Kanton und Gemeinde freiwillig;
Tabelle `waitlist` in Supabase, Irland), Vercel Web Analytics und den Sitzungsspeicher des Hinweisfensters. Kommt etwas dazu,
muss es dort stehen. Verantwortlicher, Dienstleister, Rechte und Beschwerderecht sind dieselben Angaben wie in der
Datenschutzerklärung der Webseite.
