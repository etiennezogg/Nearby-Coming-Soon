# Nearby-Coming-Soon

Öffentliche Seite von Nearby (nearby-switzerland.ch) bis zum Start: Idee, Funktionen, Preise für Unternehmen,
Warteliste, Impressum, Datenschutz. Next.js 14 (App Router), Tailwind, Framer Motion, Supabase (Tabelle der Warteliste),
Vercel. Die eigentliche Webseite mit App und Wallet liegt in den Repositories `nearby-launch` und `nearby`; diese Seite hier
wird von ihr abgelöst.

## Wie Etienne arbeiten will

- Deutsch, Schweizer Schreibweise (ss), kurze Antworten: erste Zeile = Ergebnis, dann höchstens ein paar Punkte und ein
  konkreter nächster Schritt mit Zeitangabe. Er wiederholt sich ungern.
- Keine Schlüssel oder Tokens in den Chat, weder lesen noch schreiben.
- Vor Änderungen an Produktivdaten fragen (Wartelisten-Einträge, Datenbank). Er muss ausdrücklich Ja sagen.
- Kontakt-Adresse im Impressum und in der Fusszeile: etiennezogg@gmail.com.
- **Jede Änderung muss auf dem Handy passen — er prüft es dort zuerst und will keine Formatfehler sehen**
  («Prüfe auch immer die Form für das Handy, damit es keine Fehler im Format gibt», 02.12.2026). Siehe «Handy-Prüfung».
- **Keine Bilder und Screenshots an Etienne schicken** («schik mir nicht immer Bilder, ich schaue mir das gerne selber an»,
  03.12.2026). Bilder der Seite erzeuge und prüfe ich selbst; er öffnet sie auf seinem Handy. Die Antwort nennt, was sich geändert hat
  und wo er hinschauen soll, ohne Dateien anzuhängen.
- **Nur bewerben, was es gibt.** Auf der Seite steht nichts, was nicht läuft. Funktionen, Pläne, Preise und Bedingungen
  sind eine Kopie der Webseite (`src/lib/plaene.ts` kopiert `plaene.ts` aus nearby-launch): Ändert sich dort etwas,
  hier im selben Zug nachziehen. Prüfen (vor jedem Push, der Pläne, Preise oder Werbetexte berührt):
  `PLAENE_QUELLE=/pfad/zu/nearby-launch node scripts/preise-pruefen.cjs` — vergleicht die Kopie mit der Quelle und prüft die Texte der Seite. Was es noch nicht gibt (Kundenkarten, Gutscheine zum Hochladen), steht in Klammern mit
  dem Vermerk «erst später verfügbar» und ohne Haken. Unbelegte Zahlen (Nutzerzahlen, Prozente, CO₂) gehören nicht auf die Seite. Die Zahlen auf der Startseite (Zahlenleiste, «Warum Nearby?») haben je eine Quelle; sie steht im Kommentar bei `stats`
  in `src/app/page.tsx` und unter der Leiste (Stand 03.12.2026: 33'000+ Unternehmen im Detailhandel, Ø 613 m zum nächsten
  Lebensmittelgeschäft, 113 g CO₂ pro Autokilometer). Neue Zahl: erst die Quelle, dann die Seite; dieselben Zahlen stehen in der
  Webseite (`Stats.tsx`, `EcoBand.tsx`), dort im selben Zug mitziehen.
- **Die Datenschutzerklärung (`/datenschutz`) folgt jeder Änderung** daran, was die Seite erhebt oder speichert (Formular,
  Statistik, Cookies, Dienstleister, Speicherdauer). Der Text ist von Claude geschrieben und ist kein Rechtsrat; Etienne
  muss ihn lesen und freigeben.

- **Kein Startdatum auf der Seite** (Etienne, 29.12.2026: der 1. Januar 2027 ist nicht zu schaffen). Überall «Kommt bald», bis er ein neues Datum nennt.

## Zweige und Deployment

- Vercel stellt `main` als Production auf nearby-switzerland.ch; jeder andere Zweig ergibt nur eine Vorschau. Seit
  02.12.2026 hat `main` denselben Baum wie der Arbeitszweig `claude/practical-curie-ulpbfk` (Etienne hat am 02.12. zugestimmt,
  `main` anzugleichen, damit die Seite von dort live geht). Beide gleich halten: auf dem Arbeitszweig arbeiten, dann `main`
  nachziehen (Merge, kein Force-Push). Auf `main` nur pushen, wenn die Seite wirklich live gehen soll; im Zweifel fragen. (Anders bei `nearby` und `nearby-launch`: Etienne, 10.12.2026: «immer gleich live schalten, die Seiten sind ja noch nicht offiziell».)
- **Stand 16.12.2026: `main` und der Arbeitszweig sind nicht gleich.** Der Arbeitszweig ist einige Commits voraus, vor allem das Fenster beim
  ersten Besuch im neuen Stil (`e1b813e`; dazu Notizen und Prüfskripte, die kein Besucher sieht). Etienne, 16.12.2026: «Nein wir lassen es mal so» —
  das neue Fenster geht **nicht** nach `main`, bis er es von sich aus sagt. Nicht «angleichen», nicht erneut fragen.
  Der Neuaufbau vom 26.12.2026 (Zweig `claude/project-thread-b3u6s7`, ab `main`) behält darum das bisherige Aussehen des Fensters.
- **Mit Commit und Push ist es für mich erledigt** (Etienne, 10.12.2026: «Du musst nur die Änderung pushen und committen und dann
  ist es für dich erledigt! Dies ist von nun an eine Regel!»): Das Deployment bei Vercel nicht abwarten und nicht prüfen, die
  Live-Seite nicht ansehen. Geprüft wird vorher (Build, Handy-Prüfung). Testergebnisse und Messwerte breite ich nicht aus
  («ich brauche das Ergebnis auch nicht zu sehen!!!»): nach dem Push eine kurze Meldung, was sich geändert hat, und Schluss.
- **`desktop/` und `.github/workflows/desktop.yml`:** Das Programm für Mac und Windows (Electron) wird hier gebaut und liegt
  als Release `desktop-v…` öffentlich. Der Build läuft bei jedem Push auf `main` oder den Arbeitszweig, wenn sich etwas
  unter `desktop/` ändert, und ersetzt die Installationsdateien im Release (`--clobber`). Ein Push ohne Änderung am Programm
  löst ihn nicht aus; will man ihn trotzdem überspringen, steht `[skip actions]` in der Commit-Nachricht.

## Wo was liegt

- `src/app/page.tsx` — die Startseite (Neuaufbau 26.12.2026): Versprechen («Kommt bald»), Warum mit Zahlen, Suche, Karte mit
  Geschäft, Wallet, für Geschäfte mit Preisen, Warteliste. Ruhige Bänder; einzige Scroll-Animation ist das Tablet.
- `src/components/Vorschau.tsx` — Suche, Karte und Geschäftsblatt, eine gekürzte Kopie von `components/unternehmen/Vorschau.tsx` in
  nearby-launch: ändert sich dort etwas, hier nachziehen. Keine Entfernungen, kein «4 Ergebnisse», keine erfundenen Firmennamen, keine fremden
  Marken. «© OpenStreetMap» muss sichtbar bleiben.
- `src/components/Tablet.tsx` — das Tablet mit Karte und Produkten, das sich beim Scrollen aufrichtet. Etienne wollte es ausdrücklich zurück (26.12.2026):
  nicht wieder entfernen. Es ist die einzige Scroll-Animation. Arten von Geschäften statt erfundener Namen, keine Entfernungen.
- `src/components/EmailSignup.tsx` — das Formular (Seite und Fenster); `ErstesFenster.tsx` — das Fenster beim ersten Besuch;
  `src/lib/fenster.ts` — merkt sich je Sitzung, dass es erledigt ist. `src/components/Preise.tsx` — der Preisblock (liest nur aus `src/lib/plaene.ts`).
- **Nichts von fremden Servern laden** (Schriften in `public/schriften/`, Karten als SVG in `public/`): Die Datenschutzerklärung sagt es so.
- **«Du», «Dich», «Dir», «Dein …» immer gross**, wie auf der Webseite.
- `src/app/impressum/`, `src/app/datenschutz/` — Rechtstexte. `src/app/admin/` (mit `src/app/api/admin/`) — Ansicht der Warteliste.
- `src/app/api/waitlist/route.ts` — nimmt Einträge an (Pflicht: Name und E-Mail; Kanton, Gemeinde und Rolle sind frei; die E-Mail wird klein gespeichert;
  Ratenbegrenzung und Honeypot).
- `public/og-nearby.jpg` — Vorschaubild für geteilte Links (neu erzeugen mit `node scripts/og-bild.cjs`, siehe README).

## Handy-Prüfung

Vor jedem Push, der etwas an der Oberfläche ändert, läuft `scripts/handy-pruefen.cjs`. Erst den Produktions-Build starten
(`next build`, dann `next start -p 3000`; vorher immer `pkill -f "next start"; pkill -f next-server`, sonst bedient ein alter
Server veraltete Dateien und die Seite erscheint ohne Stil), dann:

    NODE_PATH=$(npm root -g) node scripts/handy-pruefen.cjs http://localhost:3000 / /datenschutz /impressum --bilder=/tmp/handy --warte=16000

Sie misst auf sechs Handygrössen (Breite 320, 360, 375, 390, 430 und quer 667 × 375) **mit den echten Schriften** (Plus Jakarta Sans
und DM Sans von Google Fonts; das Skript lässt sie zu und meldet «Schrift nicht geladen» als Fehler, wenn sie fehlen: Mit der
schmaleren Ersatzschrift sah am 03.12.2026 alles «in Ordnung» aus, während sein iPhone Fehler zeigte). Fehler: Seite breiter als der
Bildschirm (nennt den Verursacher), Text abgeschnitten oder durch `line-clamp` gekürzt, Tippfläche unter 24 px, Eingabefeld unter
16 px (das iPhone zoomt beim Antippen), Fenster höher als der Bildschirm ohne Scrollen, Überschrift, Karte, Bild oder Feld unter einer
fixierten Leiste (`unter-leiste`), Schrift praktisch nicht zu lesen (`kontrast`: unter 1.6 : 1 gegen den Grund, auf dem sie steht;
seit 10.12.2026). Hinweise, keine Fehler, aber ansehen: Inhalt weniger als 16 px unter der Leiste
(`dicht-an-leiste`), einzelnes Wort in der letzten Zeile (`waisen`), Tippfläche unter 44 px, Schrift unter 11 px, Kontrast unter 3 : 1
(`kontrast-schwach`). «HANDY IN
ORDNUNG» (null Fehler) ist Pflicht, bevor gepusht wird. Danach die Bilder selbst ansehen (nicht an Etienne schicken); schiefe
Abstände sieht das Skript nicht.
`--warte=<ms>` wartet, bis das Fenster erscheint (15 Sekunden nach dem Öffnen, einmal je Sitzung); `--vor=<js>` führt vorher
eigene Schritte aus (Beispiel: `module.exports = async (page) => { await page.click('…') }`).

Regeln dahinter:

- Fenster scrollen selbst: Hintergrundfläche `fixed inset-0 overflow-y-auto`, das Blatt darin mit `my-auto`; das ✕ liegt im Blatt
  (mindestens 44 × 44 px) und ist ohne Scrollen sichtbar. Sonst sind auf kleinen Handys Knöpfe und ✕ nicht erreichbar.
- Eingabefelder 16 px: `globals.css` setzt auf Touch-Geräten (`@media (pointer: coarse)`) jedes Feld auf 16 px, sonst zoomt das iPhone beim
  Antippen. Neue Felder trotzdem mit `text-base` schreiben; `sm:text-sm` greift auch quer auf dem Handy (breiter als 640 px).
- Tippflächen mindestens 44 × 44 px bei Hauptknöpfen, nie unter 24 × 24 (`py-2` oder eine unsichtbare Fläche
  `relative after:absolute after:-inset-2 after:content-['']`; das Skript zählt sie mit).
- Lange Wörter in grossen Überschriften bei 320 px nachmessen.
- Umbruch am Handy: `globals.css` setzt unter 768 px `text-wrap: balance` am `body` (erbt): Bis sechs Zeilen werden etwa gleich lang,
  kein einzelnes Wort bleibt in der letzten Zeile; längere Texte brechen wie bisher. Nicht `pretty` nehmen: Es ergab in Chrome
  dieselben Umbrüche wie ohne (gemessen 03.12.2026). Knöpfe stehen am Handy
  untereinander in voller Breite, nebeneinander erst ab `sm`. Das Fenster beim ersten Besuch hat `py-3` (bei 360 × 740 passt es
  sonst nicht ohne Scrollen).
- Eine bewusste Ausnahme vom Skript (z. B. ein absichtlich gekürzter Text) steht im Code mit `data-handy-ok="Begründung"`.
