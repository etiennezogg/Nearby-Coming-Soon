import type { Metadata } from 'next'
import Zogg from '@/components/Zogg'
import Preise from '@/components/Preise'
import EmailSignup from '@/components/EmailSignup'
import ErstesFenster from '@/components/ErstesFenster'
import Tablet from '@/components/Tablet'
import { GeschaeftsBlatt, Kartenausschnitt, SuchVorschau, TREFFER, UMGEBUNG } from '@/components/Vorschau'
import { PLAENE, FUNKTIONEN, chf, type FunktionId } from '@/lib/plaene'

export const metadata: Metadata = { alternates: { canonical: '/' } }

/* ──────────────────────────────────────────────────────────────────────────
   Die Startseite (Neuaufbau 26.12.2026): 1. Versprechen und Start, 2. warum, 3. Suche, 4. Karte und Geschäft,
   5. Wallet und Tablet, 6. für Geschäfte mit Preisen, 7. Warteliste. Texte und Bilder zeigen, was die Webseite heute kann
   (nearby-launch); was erst ab einem Plan gilt, steht dabei. Pläne und Zahlen kommen aus src/lib/plaene.ts.
   ────────────────────────────────────────────────────────────────────────── */

const RAND = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-14'
const BAND = 'py-16 sm:py-20 lg:py-28'
const TITEL = 'text-balance font-syne font-extrabold tracking-tight leading-[1.06] text-[clamp(1.875rem,4.4vw,3.75rem)]'
const FLIESS = 'text-[17px] leading-[1.6] lg:text-lg lg:leading-[1.6]'
const KNOPF = 'inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-8 text-center text-base font-semibold transition-colors sm:w-auto'

const START = '1. Januar 2027'

/* «Ab dem Plan Starter»: aus FUNKTIONEN, nicht von Hand. */
const plan = (id: string) => PLAENE.find(p => p.id === id)!
const abPlan = (f: FunktionId) => `Ab dem Plan ${plan(FUNKTIONEN.find(x => x.id === f)!.ab).name}`

/* Nur Zahlen mit Beleg (Etienne, 03.12.2026: «überprüfe die Werte und korrigiere sie»). Quellen:
   33'000+ = Unternehmen im Schweizer Detailhandel 2022 (Mehrwertsteuerstatistik, nach Statista; gezählt sind Unternehmen, nicht Läden);
   613 m = BFS-Atlas 2021, durchschnittliche Distanz zum nächsten Lebensmittelgeschäft (nach Wohnbevölkerung gewichtet);
   113 g = BFE, neu zugelassene Personenwagen 2023 (112.7 g CO₂ pro km, nur Auspuff; der Bestand stösst eher mehr aus).
   10 km × 112.7 g = 1.13 kg.
   «Rund ein Drittel der KMU mit Website» = 36 %, localsearch und Hochschule Luzern, KMU Digital Pulse 2025.
   Eine Zahl ohne Quelle gehört nicht auf die Seite (siehe CLAUDE.md). */
const stats = [
  { value: '33\'000+', label: 'Unternehmen im Schweizer Detailhandel' },
  { value: 'Ø 613 m', label: 'bis zum nächsten Lebensmittelgeschäft' },
  { value: '113 g', label: 'CO₂ spart jeder Autokilometer weniger' },
]

const WEG = [
  { titel: 'Suchen', text: 'Tipp ein, was Du brauchst, und wähl Deinen Ort.' },
  { titel: 'Finden', text: 'Die Karte hebt hervor, welche Geschäfte es führen.' },
  { titel: 'Hingehen', text: 'Route starten, einkaufen, mitnehmen. Ohne Versand.' },
]

const KARTE = [
  'Öffnungszeiten, Adresse und Beschreibung auf einen Blick',
  'Angebote mit Foto und Preis',
  'Route mit einem Tipp starten',
  'Lieblingsgeschäfte in eigenen Listen speichern',
]

const VORTEILE: { titel: string; text: string; ab?: string }[] = [
  { titel: 'Gefunden, wenn jemand genau das sucht', text: 'Wer «Käse» eintippt, sieht auf der Karte, welches Geschäft in der Umgebung ihn führt. Auch dann, wenn Dich noch niemand mit Namen kennt.', ab: abPlan('gefunden') },
  { titel: 'Kundschaft, die zu Dir kommt', text: 'Deine Kunden sehen Adresse und Öffnungszeiten, starten die Route und stehen bei Dir im Laden.' },
  { titel: 'Der Verkauf bleibt bei Dir', text: 'Bezahlt wird an Deiner Kasse. Nearby wickelt keine Zahlungen ab und nimmt keine Provision.' },
  { titel: 'Dein Handy genügt', text: 'Foto machen, Preis dazu, veröffentlichen. Du brauchst weder eine eigene Webseite noch einen Onlineshop.' },
]

/* Neutrale Beispielkarten: keine fremden Marken. */
const WALLET = [
  { art: 'Kundenkarte', name: 'Bäckerei', farbe: '#b45309' },
  { art: 'Gutschein', name: 'Buchhandlung', farbe: '#1d4ed8' },
  { art: 'Kundenkarte', name: 'Hofladen', farbe: '#15803d' },
]

function WalletBild() {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[400px]">
      {WALLET.map((k, i) => (
        <div key={k.name} className={`relative rounded-3xl p-5 text-white shadow-[0_-6px_24px_rgba(0,0,0,0.18)] sm:p-6 ${i ? '-mt-24' : ''} ${i === WALLET.length - 1 ? 'h-[210px]' : 'h-[168px]'}`} style={{ background: k.farbe }}>
          <p className="flex items-baseline justify-between gap-3">
            <span className="font-syne text-xl font-extrabold tracking-tight">{k.name}</span>
            <span className="text-sm">{k.art}</span>
          </p>
          {i === WALLET.length - 1 && (
            <div className="absolute inset-x-5 bottom-5 rounded-xl bg-white px-5 py-3.5 sm:inset-x-6 sm:bottom-6">
              <div className="h-14" style={{ background: 'repeating-linear-gradient(90deg,#0d0d0d 0 2px,transparent 2px 5px,#0d0d0d 5px 9px,transparent 9px 11px,#0d0d0d 11px 12px,transparent 12px 16px)' }} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function Startseite() {
  const free = plan('free')
  const starter = plan('starter')
  return (
    <div className="bg-white text-ink">
      <header className="fixed inset-x-0 top-0 z-50 flex h-[65px] items-center justify-between border-b border-black/5 bg-white/85 px-5 backdrop-blur-xl sm:px-8 lg:px-14">
        <a href="#start" aria-label="Nearby Zogg, nach oben" className="relative py-1 font-syne text-2xl font-extrabold tracking-tight">Nearby<Zogg /></a>
        <nav aria-label="Hauptmenü" className="flex items-center gap-7 text-sm font-medium">
          <a href="#suche" className="hidden py-3 hover:underline hover:underline-offset-4 md:block">So funktioniert es</a>
          <a href="#unternehmen" className="hidden py-3 hover:underline hover:underline-offset-4 md:block">Für Geschäfte</a>
          <a href="#dabei" className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 font-semibold text-white transition-colors hover:bg-black">Eintragen</a>
        </nav>
      </header>

      <main>
        {/* 1. Das Versprechen */}
        <section id="start" className="flex min-h-[100svh] items-center justify-center px-5 pb-14 pt-[100px] text-center sm:px-8"
          style={{ background: 'linear-gradient(160deg, #4ade80 0%, #22c55e 50%, #3fd672 100%)' }}>
          <div className="w-full max-w-5xl">
            <p className="inline-flex items-center rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white">Start am {START}</p>
            <h1 className="mb-12 mt-7 font-syne font-extrabold leading-[0.92] tracking-tight sm:mb-16" style={{ fontSize: 'clamp(4.75rem, 18vw, 14rem)' }}>
              <span className="relative inline-block" style={{ ['--zogg-groesse' as string]: 'clamp(0.75rem, 1.9vw, 1.45rem)' }}>Nearby<Zogg /></span>
            </h1>
            <p className="font-syne text-[clamp(1.5rem,3.4vw,2.75rem)] font-extrabold leading-tight tracking-tight">Finde es gleich um die Ecke.</p>
            <p className={`mx-auto mt-4 max-w-[46ch] ${FLIESS}`}>
              Nearby zeigt Dir, welche Geschäfte in Deiner Nähe haben, was Du suchst. Vom Hofladen bis zur Boutique, in der ganzen Schweiz.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="#dabei" className={`${KNOPF} bg-ink text-white hover:bg-black`}>Zum Start benachrichtigen</a>
              <a href="#unternehmen" className={`${KNOPF} border-2 border-ink hover:bg-ink/10`}>Ich habe ein Geschäft</a>
            </div>
          </div>
        </section>

        {/* 2. Warum */}
        <section className={`${RAND} ${BAND}`}>
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <h2 className={TITEL}>Was Du suchst, liegt oft nur ein paar Hundert Meter entfernt.</h2>
            <div className={`space-y-4 text-ink/75 ${FLIESS}`}>
              <p>Nur weisst Du es nicht. Also bestellst Du online, oft im Ausland, obwohl das gleiche Produkt um die Ecke im Regal steht.</p>
              <p>Nur rund ein Drittel der Schweizer KMU hat eine eigene Website. Nearby gibt jedem Laden ein digitales Schaufenster, und Dir den Weg dorthin.</p>
            </div>
          </div>
          <dl className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-3 lg:mt-20">
            {stats.map(s => (
              <div key={s.label} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-5">
                <dt className="mt-2 max-w-[26ch] text-base leading-snug text-ink/75">{s.label}</dt>
                <dd className="font-syne text-[clamp(2.25rem,4vw,3.25rem)] font-extrabold leading-none tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-[75ch] text-sm leading-relaxed text-gray-600">
            Ein Einkaufsweg von 10 km mit dem Auto (hin und zurück) verursacht rund 1,1 kg CO₂. Wer zu Fuss in den Laden um die Ecke geht, spart sie.
            Quellen: localsearch und Hochschule Luzern 2025, Statista (Mehrwertsteuerstatistik 2022), BFS 2021, BFE 2023.
          </p>
        </section>

        {/* 3. Die Suche */}
        <section id="suche" className="scroll-mt-[64px] bg-green">
          <div className={`${RAND} pb-10 pt-16 sm:pt-20 lg:pb-14 lg:pt-28`}>
            <h2 className={`${TITEL} max-w-[18ch]`}>Von der Suche direkt in den Laden.</h2>
          </div>
          <Kartenausschnitt spaet karte="cham" mitte={[1620, 640]} zoom={1} fokus={['50%', '56%']} standort={[1738, 606]} punkte={TREFFER} className="h-[440px] sm:h-[560px]">
            <div className="absolute inset-x-4 top-5 sm:inset-x-8 lg:inset-x-auto lg:left-14 lg:top-12 lg:w-[540px]">
              <SuchVorschau />
            </div>
          </Kartenausschnitt>
          <ol className={`${RAND} grid gap-x-12 gap-y-8 py-12 md:grid-cols-3 lg:py-16`}>
            {WEG.map((w, i) => (
              <li key={w.titel}>
                <h3 className="font-syne text-2xl font-extrabold tracking-tight">{i + 1}. {w.titel}</h3>
                <p className={`mt-2 max-w-[38ch] ${FLIESS}`}>{w.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4. Die Karte und ein Geschäft */}
        <section className="lg:grid lg:grid-cols-2">
          <div className="flex flex-col justify-center px-5 py-16 sm:px-8 sm:py-20 lg:py-28 lg:pl-14 lg:pr-16 xl:pl-[max(3.5rem,calc((100vw-1280px)/2+3.5rem))]">
            <h2 className={TITEL}>Deine Nachbarschaft auf einer Karte.</h2>
            <ul className="mt-8 lg:mt-10">
              {KARTE.map(k => <li key={k} className={`border-t border-ink/15 py-4 ${FLIESS}`}>{k}</li>)}
            </ul>
          </div>
          <div className="relative lg:min-h-[800px]">
            <Kartenausschnitt spaet mitte={[1208, 732]} zoom={1.4} fokus={['50%', 'var(--fokus-y)']} hinweis="top-2 right-2" punkte={UMGEBUNG}
              className="h-[320px] [--fokus-y:58%] lg:absolute lg:inset-0 lg:h-full lg:[--fokus-y:28%]" />
            <GeschaeftsBlatt className="relative -mt-7 rounded-t-[28px] shadow-[0_-4px_32px_rgba(0,0,0,0.14)] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mx-auto lg:mt-0 lg:w-[min(100%-4rem,460px)]" />
          </div>
        </section>

        {/* 5. Die Wallet: speichert nur, was man selbst einträgt */}
        <section className="bg-[#f4f1e9]">
          <div className={`${RAND} ${BAND} grid items-center gap-x-16 gap-y-12 lg:grid-cols-2`}>
            <div>
              <h2 className={TITEL}>Alle Karten an einem Ort.</h2>
              <p className={`mt-6 max-w-[46ch] text-ink/75 ${FLIESS}`}>
                Trag Deine Kundenkarten und Gutscheine einmal in die Wallet ein. An der Kasse zeigst Du den Strichcode auf dem Handy.
              </p>
            </div>
            <WalletBild />
          </div>
        </section>

        {/* Das Tablet, das sich beim Scrollen aufrichtet (Etienne, 26.12.2026: «Bau das bitte noch einmal zurück») */}
        <section className="overflow-hidden pb-20 pt-16 sm:pt-20 lg:pb-32 lg:pt-28">
          <div className={`${RAND} text-center`}>
            <h2 className={TITEL}>Wo gibt es was? Auf einen Blick.</h2>
            <p className={`mx-auto mt-5 max-w-[46ch] text-ink/75 ${FLIESS}`}>Such zum Beispiel nach Matcha. Du siehst, welche Geschäfte ihn führen und wo sie sind.</p>
          </div>
          <Tablet />
        </section>

        {/* 6. Für Geschäfte */}
        <section id="unternehmen" className="scroll-mt-[64px] bg-ink text-white">
          <div className={`${RAND} ${BAND}`}>
            <p className="mb-3 text-sm font-semibold text-green">Für Geschäfte</p>
            <h2 className={`${TITEL} max-w-[18ch]`}>Schneller als jedes Paket.</h2>
            <p className={`mt-5 max-w-[52ch] text-white/75 ${FLIESS}`}>
              Deine Kundschaft wohnt um die Ecke. Nearby zeigt ihr, was Du hast, wo Du bist und wann Du offen hast.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a href="#dabei-geschaeft" className={`${KNOPF} bg-green text-ink hover:bg-[#4ade80]`}>Geschäft vormerken</a>
              <p className="text-base text-white/75">{free.limit} Produkte gratis, mehr ab {chf(starter.preis as number)} im Monat.</p>
            </div>
            <ul className="mt-14 grid gap-x-16 gap-y-10 md:grid-cols-2 lg:mt-20 lg:gap-y-14">
              {VORTEILE.map(v => (
                <li key={v.titel} className="border-t border-white/25 pt-5">
                  <h3 className="font-syne text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{v.titel}</h3>
                  <p className="mt-3 max-w-[52ch] text-[17px] leading-[1.6] text-white/75">{v.text}</p>
                  {v.ab && <p className="mt-2 text-sm font-semibold text-green">{v.ab}</p>}
                </li>
              ))}
            </ul>
            <div id="preise" className="mt-20 scroll-mt-24 lg:mt-28">
              <Preise />
            </div>
          </div>
        </section>

        {/* 7. Die Warteliste */}
        <section id="dabei" className="scroll-mt-[64px] bg-green">
          <div id="dabei-geschaeft" className={`${RAND} ${BAND} grid scroll-mt-[64px] items-center gap-x-16 gap-y-10 lg:grid-cols-2`}>
            <div>
              <h2 className="text-balance font-syne text-[clamp(2.25rem,6vw,5rem)] font-extrabold leading-[1] tracking-[-0.03em]">Sei beim Start dabei.</h2>
              <p className={`mt-5 max-w-[40ch] ${FLIESS}`}>Nearby startet am {START}. Trag Dich ein, und Du bekommst eine E-Mail, sobald es losgeht.</p>
            </div>
            <div className="rounded-3xl bg-white p-5 sm:p-8">
              <EmailSignup anker />
            </div>
          </div>
        </section>
      </main>

      <ErstesFenster />

      <footer className={`${RAND} py-12`}>
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div>
            <p className="relative w-fit font-syne text-xl font-extrabold tracking-tight">Nearby<Zogg /></p>
            <p className="mt-5 text-sm text-gray-600">Die Plattform für lokales Einkaufen in der Schweiz.</p>
            <p className="mt-1 text-sm text-gray-600">© Nearby · Cham, Schweiz</p>
          </div>
          <div className="grid grid-cols-[auto_auto] justify-between gap-x-8 sm:gap-x-16">
            <ul className="text-sm text-gray-700">
              {[
                { text: 'Instagram', href: 'https://instagram.com/nearby_switzerland', aussen: true },
                { text: 'LinkedIn', href: 'https://www.linkedin.com/company/146496070/', aussen: true },
                { text: 'Impressum', href: '/impressum' },
                { text: 'Datenschutz', href: '/datenschutz' },
              ].map(l => (
                <li key={l.text}>
                  <a href={l.href} {...(l.aussen ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="inline-block py-2.5 underline-offset-4 hover:text-ink hover:underline">{l.text}</a>
                </li>
              ))}
            </ul>
            <div className="text-sm text-gray-700">
              <p className="pt-2.5 font-medium text-ink">Etienne Zogg</p>
              <p>Gründer &amp; Entwickler</p>
              <a href="mailto:etiennezogg@gmail.com" className="inline-block py-2.5 underline-offset-4 hover:text-ink hover:underline">etiennezogg@gmail.com</a>
            </div>
          </div>
        </div>
        <p className="mt-8 border-t border-gray-200 pt-6 text-[13px] leading-relaxed text-gray-600">
          Nearby ist eine Informationsplattform und tritt nicht als Verkäufer oder Vertragspartner auf. Alle Angaben zu Produkten, Preisen und Verfügbarkeit stammen von den jeweiligen Geschäften. Nearby übernimmt keine Gewähr für deren Richtigkeit oder Vollständigkeit.
        </p>
      </footer>
    </div>
  )
}
