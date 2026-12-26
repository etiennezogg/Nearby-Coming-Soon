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
muss es dort stehen. Schriften und Karten liegen in `public/`, nichts kommt von fremden Servern. Verantwortlicher, Dienstleister, Rechte und Beschwerderecht sind dieselben Angaben wie in der
Datenschutzerklärung der Webseite.

## Handy-Prüfung

Die Seite muss auf dem Handy ohne Formatfehler aussehen. Vor jedem Push, der etwas an der Oberfläche ändert, prüft
`scripts/handy-pruefen.cjs` die Seiten auf sechs Handygrössen (320, 360, 375, 390, 430 Breite und quer 667 × 375): Seite breiter
als der Bildschirm, abgeschnittener Text, zu kleine Tippflächen, Eingabefelder unter 16 px (iPhone-Zoom), Fenster ohne Scrollen,
Überschrift unter der Leiste. Aufruf (Produktions-Build läuft auf Port 3000, Playwright global installiert):

    NODE_PATH=$(npm root -g) node scripts/handy-pruefen.cjs http://localhost:3000 / /datenschutz /impressum --bilder=/tmp/handy --warte=16000

`--warte` lässt das Fenster erscheinen, das nach 15 Sekunden aufgeht. Am Ende steht «HANDY IN ORDNUNG» oder «HANDY: FEHLER
BEHEBEN». Danach die Bilder im Ordner ansehen. Die Regeln dahinter stehen in `CLAUDE.md`.
