import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Datenschutz — Nearby',
  description: 'Welche Daten die Coming-Soon-Seite von Nearby erhebt und was damit geschieht.',
}

/* Die Datenschutzerklärung der Coming-Soon-Seite. Sie ist kürzer als die der Webseite (nearby-launch, /datenschutz), weil es hier
   kein Konto, keine Karte und keine App gibt: nur die Warteliste und die Besuchszahlen. Verantwortlicher, Dienstleister (Supabase,
   Vercel), Rechte und Beschwerderecht sind dieselben Angaben wie dort. Ändert sich eine davon, muss sie in beiden stehen. Was die
   Seite speichert (Formular «Benachrichtigen», Sitzungsspeicher des Hinweisfensters, Vercel Analytics in layout.tsx), muss hier
   stehen: Kommt etwas dazu, wird hier nachgezogen. */
const h2 = 'font-syne font-bold text-xl text-ink mb-3'
const h3 = 'font-dm font-semibold text-ink mt-5 mb-1.5'
const text = 'text-gray-700 leading-relaxed'
const link = 'text-[#15803d] underline underline-offset-2'

export default function DatenschutzPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-[760px] mx-auto px-5 pt-14 pb-16 md:pt-24">
        <Link href="/" className="inline-block py-2 text-sm text-gray-500 hover:text-ink transition-colors mb-8">
          ← Zur Startseite
        </Link>

        <p className="text-xs text-gray-500 mb-2">Stand: Dezember 2026</p>
        <h1
          className="font-syne font-extrabold text-ink tracking-tight leading-[1.1] mb-2"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
        >
          Datenschutz
        </h1>
        <p className="text-gray-500 mb-12">Nearby — Lokales Einkaufen in der Schweiz</p>

        <div className="flex flex-col gap-8">
          <section>
            <h2 className={h2}>1. Verantwortlicher</h2>
            <p className={text}>
              Für die Erhebung und Verarbeitung von Personendaten auf dieser Seite ist verantwortlich:
            </p>
            <p className={`${text} mt-3`}>
              Etienne Zogg<br />
              Postfach<br />
              6330 Cham, Schweiz<br />
              <a href="mailto:etiennezogg@gmail.com" className={link}>etiennezogg@gmail.com</a>
            </p>
          </section>

          <section>
            <h2 className={h2}>2. Was diese Seite ist</h2>
            <p className={text}>
              Diese Seite kündigt den Start von Nearby an. Du kannst Dich eintragen, damit wir Dich informieren, wenn
              Nearby in Deiner Region startet. Ein Konto, eine Karte oder eine App gibt es hier noch nicht. Schriften und Kartenbilder
              liegen auf dieser Seite selbst und werden nicht von anderen Anbietern geladen.
            </p>
          </section>

          <section>
            <h2 className={h2}>3. Welche Personendaten wir erheben</h2>

            <h3 className={h3}>3.1 Eintrag für die Benachrichtigung</h3>
            <p className={text}>
              Wenn Du Dich einträgst, speichern wir Deinen Namen, Deine E-Mail-Adresse und ob Du Dich als Kunde oder als
              Verkäufer einträgst. Kanton und Gemeinde sind freiwillig. Wir verwenden die Angaben nur, um Dich zu informieren,
              wenn Nearby startet, und geben sie nicht weiter, ausser an die technischen Dienstleister in Abschnitt 4. Grundlage
              ist Deine Einwilligung durch das Eintragen.
            </p>

            <h3 className={h3}>3.2 Technische Daten</h3>
            <p className={text}>
              IP-Adresse (anonymisiert), Seitenaufrufe, Gerätetyp, Browser, Land — erhoben durch unseren Hosting-Anbieter
              Vercel. Die Besuche zählt Vercel Web Analytics (Seitenaufrufe, Land, Gerätetyp, Betriebssystem, Browser und
              verweisende Seite). Diese Zahlen werden nicht mit Deinem Eintrag für die Benachrichtigung verknüpft.
              Beim Eintragen merkt sich der Server Deine IP-Adresse rund eine Stunde im Arbeitsspeicher, damit niemand die Liste mit
              Einträgen überschwemmt. Sie wird nicht mit Deinem Eintrag gespeichert.
            </p>

            <h3 className={h3}>3.3 Cookies und Speicher im Browser</h3>
            <p className={text}>
              Diese Seite setzt selbst keine Cookies. Der Sitzungsspeicher Deines Browsers merkt sich bis zum Schliessen des Tabs,
              dass Du das Fenster zur Benachrichtigung geschlossen oder Dich eingetragen hast. Das bleibt auf Deinem Gerät und wird nicht an uns
              übermittelt.
            </p>
          </section>

          <section>
            <h2 className={h2}>4. Dienstleister und Datenübermittlung</h2>
            <p className={text}>
              <strong className="font-semibold text-ink">Supabase Inc.</strong> — Datenbank, in der Dein Eintrag liegt. Server in
              Irland (EU), Auftragsverarbeitungsvertrag (DPA) vorhanden.{' '}
              <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" className={link}>supabase.com/privacy</a>
            </p>
            <p className={`${text} mt-3`}>
              <strong className="font-semibold text-ink">Vercel Inc.</strong> — Hosting, Server-Logs und Besuchszahlen (Web Analytics).
              Hauptsitz USA, Datenübermittlung über die EU-Standardvertragsklauseln (SCC).{' '}
              <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className={link}>vercel.com/legal/privacy-policy</a>
            </p>
          </section>

          <section>
            <h2 className={h2}>5. Speicherdauer</h2>
            <p className={text}>
              Einträge für die Benachrichtigung: bis Du die Löschung verlangst.<br />
              Technische Logs: automatische Löschung nach 90 Tagen.
            </p>
          </section>

          <section>
            <h2 className={h2}>6. Deine Rechte</h2>
            <p className={text}>
              Du hast das Recht auf Auskunft, Berichtigung, Löschung, Datenportabilität, Widerspruch und Einschränkung der
              Verarbeitung. Anfragen, auch um Deinen Eintrag löschen zu lassen, richtest Du an{' '}
              <a href="mailto:etiennezogg@gmail.com" className={link}>etiennezogg@gmail.com</a>. Ich antworte so schnell wie möglich.
            </p>
          </section>

          <section>
            <h2 className={h2}>7. Beschwerderecht</h2>
            <p className={text}>
              Du kannst eine Beschwerde beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) einreichen:{' '}
              <a href="https://www.edoeb.admin.ch" target="_blank" rel="noopener noreferrer" className={link}>www.edoeb.admin.ch</a>
            </p>
          </section>

          <section>
            <h2 className={h2}>8. Änderungen</h2>
            <p className={text}>
              Diese Erklärung kann jederzeit angepasst werden. Die jeweils aktuelle Version ist unter /datenschutz abrufbar.
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
