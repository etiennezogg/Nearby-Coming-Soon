import type { ReactNode } from 'react'
import OrtZeichen from './OrtZeichen'

/* ──────────────────────────────────────────────────────────────────────────
   Die Vorschauen der Startseite: Kartenausschnitt, Blatt eines Geschäfts und Suche. Eine gekürzte Kopie von
   nearby-launch, src/components/unternehmen/Vorschau.tsx, und die spiegelt die echte Karte und Suche. Ändert sich dort
   etwas, hier nachziehen. Was es in der App nicht gibt (Entfernungen, Lagerbestand), kommt hier nicht vor.

   Der Kartengrund ist eine eigene Zeichnung (public/karte-zug.svg und karte-cham.svg) aus Daten von OpenStreetMap (ODbL, über
   die Overture Maps Foundation), 1 px = 1 m. Die Seite holt dafür nichts von einem fremden Server. Der Hinweis
   «© OpenStreetMap» ist Pflicht und muss sichtbar bleiben.
   ────────────────────────────────────────────────────────────────────────── */

const KARTEN = {
  zug: { src: '/karte-zug.svg', b: 2400, h: 1400 },
  cham: { src: '/karte-cham.svg', b: 3000, h: 1400 },
}

/* Farben je Geschäftstyp, wie KATEGORIE in MapView.tsx. */
export const FARBEN = {
  hofladen: '#22c55e', laden: '#6366f1', marktstand: '#f59e0b',
  gastro: '#ef4444', dienstleister: '#3b82f6', freizeit: '#14b8a6',
}

export interface Punkt {
  /* Lage auf der Zeichnung in ihren Pixeln: So liegen die Punkte in jeder Fensterbreite auf denselben Häusern. */
  x: number
  y: number
  farbe: string
  /* Führt das gesuchte Produkt: grosser Punkt mit weissem Rand und Schatten, wie auf der echten Karte. Hat ein Ausschnitt Treffer,
     sind die übrigen Punkte klein und blass (Etienne, 23.12.2026). */
  treffer?: boolean
  /* Schon übersetzt oder selbst getippt. */
  name?: string
  /* Name links statt rechts vom Punkt (die Karte weicht ebenso aus, wenn rechts kein Platz ist). */
  links?: boolean
}

export function Kartenausschnitt({ karte = 'zug', mitte, zoom, fokus = ['50%', '50%'], punkte, standort, className = '', hinweis = 'bottom-2 right-2', spaet, children }: {
  karte?: keyof typeof KARTEN
  /* Dieser Punkt der Zeichnung liegt im Ausschnitt bei `fokus` (von links und oben; auch CSS-Variablen, damit er je Fensterbreite anders liegen kann). */
  mitte: [number, number]
  zoom: number
  fokus?: [string, string]
  punkte: Punkt[]
  standort?: [number, number]
  className?: string
  /* Wo «© OpenStreetMap» steht: nie unter einem Blatt oder der Suche. */
  hinweis?: string
  /* Zeichnung erst laden, wenn der Ausschnitt zu sehen ist (weiter unten auf der Seite). */
  spaet?: boolean
  children?: ReactNode
}) {
  const grund = KARTEN[karte]
  const gedaempft = punkte.some(p => p.treffer)
  return (
    <div className={`relative isolate overflow-hidden bg-[#f4f1e9] ${className}`}>
      <div role="img" aria-label="Kartenausschnitt mit farbigen Punkten für Geschäfte" className="absolute isolate"
        style={{ left: `calc(${fokus[0]} - ${mitte[0] * zoom}px)`, top: `calc(${fokus[1]} - ${mitte[1] * zoom}px)`, width: grund.b * zoom, height: grund.h * zoom }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading={spaet ? 'lazy' : undefined} src={grund.src} alt="" draggable={false} className="block h-full w-full max-w-none select-none" />
        {standort && (
          <span aria-hidden="true" className="absolute h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#3b82f6] shadow-[0_0_0_9px_rgba(59,130,246,0.18)]"
            style={{ left: standort[0] * zoom, top: standort[1] * zoom }} />
        )}
        {punkte.map((p, i) => {
          const blass = gedaempft && !p.treffer
          const r = p.treffer ? 17 : blass ? 7.5 : p.name ? 13 : 10.5
          return (
            <span key={i} aria-hidden="true" className="absolute" style={{ left: p.x * zoom, top: p.y * zoom, zIndex: p.name ? 2 : 1 }}>
              <span className="absolute box-border -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300"
                style={{ width: 2 * r, height: 2 * r, background: p.farbe, opacity: blass ? 0.5 : 1,
                  border: p.treffer ? '3px solid #fff' : blass ? 'none' : '1.5px solid #fff', boxShadow: p.treffer ? '0 2px 8px rgba(0,0,0,0.35)' : undefined }} />
              {p.name && (
                <span data-handy-ok="Name auf der Karte: lange Namen enden mit «…», wie auf der echten Karte"
                  className="absolute max-w-[170px] -translate-y-1/2 truncate whitespace-nowrap px-1 font-syne text-[13px] font-extrabold leading-5 transition-colors duration-300"
                  style={{
                    [p.links ? 'right' : 'left']: r, color: p.farbe,
                    textShadow: '0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff, 1px 0 0 #fff, -1px 0 0 #fff, 0 1px 0 #fff, 0 -1px 0 #fff',
                  }}>{p.name}</span>
              )}
            </span>
          )
        })}
      </div>
      {children}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer"
        className={`absolute z-10 rounded bg-white/85 px-1.5 py-1 text-[11px] leading-none text-gray-600 hover:text-gray-900 after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] ${hinweis}`}>
        © OpenStreetMap
      </a>
    </div>
  )
}

/* ── Ein Beispiel für das Blatt eines Geschäfts ──
   Schlichte Zeichnungen statt Fotos: Es ist ein Beispiel, kein echtes Angebot. */
const BAECKEREI = {
  farbe: FARBEN.gastro, typ: 'Gastronomie · Bäckerei & Konditorei', name: 'Bäckerei', adresse: 'Dorfstrasse 12, 6300 Zug',
  text: 'Brot aus dem Steinofen. Jeden Morgen ab sechs Uhr.',
  angebote: [
    { name: 'Sauerteigbrot', preis: 'CHF 7.50', ton: '#f3dcc0', bild: <><path d="M8 38c0-13 11-20 24-20s24 7 24 20c0 7-4 9-9 9H17c-5 0-9-2-9-9z" fill="#b8733a" /><path d="M20 26l6 12M31 23l5 13M42 25l4 10" stroke="#f4dcb8" strokeWidth="3.2" strokeLinecap="round" /></> },
    { name: 'Buttergipfel', preis: 'CHF 1.80', ton: '#d5e3ee', bild: <><path d="M7 43c1-15 11-25 25-25s24 10 25 25c-4 3-10 2-12-3-2-4-7-7-13-7s-11 3-13 7c-2 5-8 6-12 3z" fill="#d68f3e" /><path d="M20 23l3 12M32 18v15M44 23l-3 12" stroke="#a9652090" strokeWidth="2.6" strokeLinecap="round" /></> },
    { name: 'Aprikosenwähe', preis: 'CHF 5.50', ton: '#f8d3c5', bild: <><path d="M8 25c14-9 34-9 48 0L32 55z" fill="#f7b04a" /><path d="M6 25c15-11 37-11 52 0l-2.6 4.4c-14-9-33-9-46.8 0z" fill="#b8733a" /><ellipse cx="25" cy="32" rx="5" ry="4" fill="#ee7d2c" /><ellipse cx="38.5" cy="32" rx="5" ry="4" fill="#ee7d2c" /><ellipse cx="32" cy="42" rx="4.6" ry="4" fill="#ee7d2c" /></> },
  ],
}

/* Das Blatt, das beim Antippen eines Geschäfts aufgeht: wie in MapView.tsx. */
export function GeschaeftsBlatt({ className = '' }: { className?: string }) {
  const b = BAECKEREI
  return (
    <div className={`bg-white text-ink ${className}`}>
      <div className="flex justify-center pb-1 pt-3"><span className="h-1 w-9 rounded-full bg-gray-200" /></div>
      <div className="border-b border-gray-100 px-5 pb-4 pt-1 sm:px-6">
        <p className="mb-2 flex items-center gap-2 text-xs font-medium" style={{ color: b.farbe }}>
          <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: b.farbe }} />
          <span>{b.typ}</span>
        </p>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h3 className="min-w-0 grow basis-[9rem] font-syne text-xl font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere]">{b.name}</h3>
          <span className="flex flex-shrink-0 gap-2" aria-hidden="true">
            {[
              <svg key="herz" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>,
              <svg key="route" width="15" height="15" viewBox="0 0 24 24" fill="#6b7280"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>,
              <svg key="zeit" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
            ].map(icon => (
              <span key={icon.key} className="flex h-9 w-9 items-center justify-center rounded-[10px] border-[1.5px] border-gray-300 bg-white">{icon}</span>
            ))}
          </span>
        </div>
        <p className="text-sm text-gray-500">{b.adresse}</p>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">{b.text}</p>
      </div>
      <p className="px-4 pb-2 pt-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Alle Angebote</p>
      <ul className="grid grid-cols-3 gap-1.5 px-2 pb-3">
        {b.angebote.map(a => (
          <li key={a.name} className="overflow-hidden rounded-[14px] border border-[#f0f0ee] bg-white">
            <div className="aspect-square p-[14%]" style={{ background: a.ton }}>
              <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">{a.bild}</svg>
            </div>
            <div className="px-2 pb-2 pt-1.5">
              <p className="text-xs font-semibold leading-tight [overflow-wrap:anywhere] hyphens-auto">{a.name}</p>
              <p className="mt-0.5 text-xs font-bold text-gray-700">{a.preis}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ── Die Suche ──
   Die Vorschläge sind das, was die echte Suche für «Käse» aus der festen Produktliste liefert (SearchBar.tsx). */
const SUCHBEGRIFF = 'Käse'
const VORSCHLAEGE = [
  { name: 'Käse', vor: '', treffer: 'Käse', kategorie: 'Lebensmittel' },
  { name: 'Raclettekäse', vor: 'Raclette', treffer: 'käse', kategorie: 'Lebensmittel' },
]

const Lupe = ({ g }: { g: number }) => (
  <svg width={g} height={g} viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="22" y2="22" /></svg>
)

/* `kompakt`: nur das Feld, klein genug fürs Tablet und ohne Vorschläge. */
export function SuchVorschau({ begriff = SUCHBEGRIFF, ort = 'Cham', kompakt }: { begriff?: string; ort?: string; kompakt?: boolean }) {
  return (
    <div className="text-ink">
      <div className="flex h-[52px] items-center gap-2 rounded-full bg-white pl-4 pr-2 shadow-[0_12px_32px_rgba(0,0,0,0.16)] md:h-16 md:gap-4 md:pl-6 md:pr-7">
        <Lupe g={20} />
        <span className="min-w-0 flex-1 text-base font-medium text-gray-700 md:text-lg">{begriff}</span>
        <span className="flex flex-shrink-0 items-center gap-1.5 border-l border-gray-200 pl-3 pr-1.5 text-sm font-semibold text-gray-700 sm:text-base sm:font-medium md:pl-5 md:pr-0">
          <OrtZeichen />
          <span className="sm:hidden">{ort}</span><span className="hidden sm:inline">{ort} (ZG)</span>
        </span>
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#0d0d0d] text-white md:hidden">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
        </span>
      </div>
      {!kompakt && <ul className="mt-2.5 hidden overflow-hidden rounded-3xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.14)] sm:block">
        {VORSCHLAEGE.map((v, i) => (
          <li key={v.name} className={`flex items-center justify-between gap-3 px-6 py-3.5 ${i === 0 ? 'bg-gray-50' : ''}`}>
            <span className="flex min-w-0 items-center gap-3 text-sm font-medium text-gray-700">
              <Lupe g={14} />
              <span>{v.vor}<b className="font-bold text-gray-900">{v.treffer}</b></span>
            </span>
            <span className="flex-shrink-0 text-xs text-gray-500">{v.kategorie}</span>
          </li>
        ))}
      </ul>}
    </div>
  )
}

/* Punkte rund um die Bäckerei: Arten von Geschäften, keine erfundenen Namen. */
export const UMGEBUNG: Punkt[] = [
  { x: 1208, y: 732, farbe: FARBEN.gastro, name: 'Bäckerei' },
  { x: 1120, y: 705, farbe: FARBEN.laden, name: 'Boutique' }, { x: 1225, y: 622, farbe: FARBEN.freizeit, name: 'Buchhandlung' },
  { x: 1142, y: 655, farbe: FARBEN.hofladen, name: 'Hofladen' }, { x: 1300, y: 852, farbe: FARBEN.marktstand },
  { x: 1412, y: 730, farbe: FARBEN.dienstleister }, { x: 1180, y: 560, farbe: FARBEN.laden }, { x: 1052, y: 846, farbe: FARBEN.dienstleister },
]

/* Die Treffer für «Käse» auf der breiten Karte (karte-cham.svg). Höchstens ein roter Punkt: Mehrere sehen aus, als wäre schon
   alles geschlossen (Etienne, 23.12.2026). */
export const TREFFER: Punkt[] = [
  { x: 1685, y: 755, farbe: FARBEN.hofladen, treffer: true, name: 'Hofladen', links: true },
  { x: 1632, y: 572, farbe: FARBEN.laden, treffer: true, name: 'Quartierladen', links: true },
  { x: 1530, y: 658, farbe: FARBEN.marktstand, treffer: true, name: 'Marktstand' },
  { x: 1745, y: 503, farbe: FARBEN.dienstleister }, { x: 1835, y: 738, farbe: FARBEN.gastro }, { x: 2046, y: 730, farbe: FARBEN.freizeit },
  { x: 1880, y: 370, farbe: FARBEN.laden }, { x: 1987, y: 562, farbe: FARBEN.marktstand }, { x: 2160, y: 420, farbe: FARBEN.dienstleister },
  { x: 2212, y: 542, farbe: FARBEN.hofladen }, { x: 1238, y: 676, farbe: FARBEN.laden }, { x: 1178, y: 552, farbe: FARBEN.dienstleister },
  { x: 1345, y: 745, farbe: FARBEN.freizeit },
]
