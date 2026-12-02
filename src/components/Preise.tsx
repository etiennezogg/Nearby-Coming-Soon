'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  PLAENE, FUNKTIONEN, hatFunktion, hatJahrespreis, betrag, jahresErsparnis, chf, preisText,
  MAX_ERSPARNIS_PROZENT, PREIS_FUSSNOTE, type Plan, type Intervall,
} from '@/lib/plaene'

/* ──────────────────────────────────────────────────────────────────────────
   Der Preisblock der Coming-Soon-Seite (Abschnitt «Für Unternehmen», dunkel).

   Er sagt dasselbe wie die Preistabelle der Webseite (nearby-launch, PreisTabelle.tsx), nur kompakter gesetzt: oben der Schalter
   «Monatlich / Jährlich», darunter die drei Pläne zum Selberbuchen mit der Zahl der Posts gross, dem Preis, für wen der Plan
   gedacht ist und der Liste dessen, was das Geschäft im Plan kann («Dein Geschäft»: Haken, Kreuz, oder Uhr mit «erst später
   verfügbar» für das, was es noch nicht gibt). Enterprise ist ein Gespräch und steht als eigene Zeile darunter. Die Bedingungen
   stehen in Zeilen unter den Karten, und die AGB der Webseite haben das letzte Wort.

   Alle Zahlen und Texte der Pläne kommen aus src/lib/plaene.ts (eine Kopie der Pläne der Webseite). Ändert sich dort etwas,
   ändert sich hier die Tabelle mit; die Bedingungen in den Zeilen unten müssen dann zu den AGB der Webseite passen.
   ────────────────────────────────────────────────────────────────────────── */

/* Das eine Grau für alles, was ein Plan nicht hat (Kreuz) oder noch nicht hat (Uhr). Auf dem dunklen Grund (#0d0d0d) gut lesbar
   (über 5 : 1), aber deutlich leiser als die Schrift der Dinge, die ein Plan hat. */
const NICHT_DA = 'text-white/50'

function Haken({ ja, children }: { ja: boolean; children: React.ReactNode }) {
  return (
    <li className={`flex items-start gap-2.5 text-[13.5px] leading-snug ${ja ? 'text-white/90' : NICHT_DA}`}>
      {ja ? (
        <svg className="mt-[3px] flex-shrink-0 text-green" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg className="mt-[3px] flex-shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      )}
      <span>
        <span className="sr-only">{ja ? 'Enthalten:' : 'Nicht enthalten:'} </span>
        {children}
      </span>
    </li>
  )
}

/* Eine Funktion, die der Plan bekommen soll, die es aber noch nicht gibt: Uhr statt Haken, der Text in Klammern, dazu der
   Vermerk. Bewusst kein Haken — das ist ein Ausblick, keine Leistung. */
function Spaeter({ children }: { children: React.ReactNode }) {
  return (
    <li className={`flex items-start gap-2.5 text-[13.5px] leading-snug ${NICHT_DA}`}>
      <svg className="mt-[3px] flex-shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" />
      </svg>
      <span>
        <span className="sr-only">Noch nicht verfügbar: </span>
        ({children}){' '}
        <span className="ml-1 inline-block align-[1px] whitespace-nowrap rounded bg-white/10 px-1.5 py-[3px] text-[10px] font-semibold uppercase tracking-[0.08em]">
          Erst später verfügbar
        </span>
      </span>
    </li>
  )
}

/* Der Schalter «Monatlich / Jährlich» — eine Radiogruppe, mit Pfeiltasten bedienbar. */
function Zahlungsweise({ wert, setze }: { wert: Intervall; setze: (i: Intervall) => void }) {
  const optionen: { id: Intervall; text: string }[] = [
    { id: 'monat', text: 'Monatlich' },
    { id: 'jahr', text: 'Jährlich' },
  ]

  function taste(e: React.KeyboardEvent<HTMLButtonElement>) {
    const richtung = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!richtung) return
    e.preventDefault()
    const idx = (optionen.findIndex(o => o.id === wert) + richtung + optionen.length) % optionen.length
    setze(optionen[idx].id)
    const knoepfe = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button[role="radio"]')
    knoepfe?.[idx]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label="Zahlungsweise"
      className="mb-8 flex w-full max-w-[460px] rounded-xl bg-white/[0.08] p-1"
    >
      {optionen.map(o => {
        const aktiv = wert === o.id
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={aktiv}
            tabIndex={aktiv ? 0 : -1}
            aria-label={o.id === 'jahr' ? `Jährlich, bis zu ${MAX_ERSPARNIS_PROZENT} Prozent sparen` : undefined}
            onClick={() => setze(o.id)}
            onKeyDown={taste}
            className={`flex-1 flex items-center justify-center gap-2.5 rounded-lg px-3 sm:px-5 py-2.5 text-[15px] transition-colors ${
              aktiv ? 'bg-white text-ink font-medium' : 'text-white/60 hover:text-white'
            }`}
          >
            {o.text}
            {o.id === 'jahr' && (
              <span aria-hidden="true" className="rounded-md bg-green text-white text-[10px] font-semibold tracking-[0.1em] uppercase px-2 py-1 whitespace-nowrap">
                <span className="sm:hidden">−{MAX_ERSPARNIS_PROZENT} %</span>
                <span className="hidden sm:inline">Bis zu {MAX_ERSPARNIS_PROZENT} % sparen</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

function abrechnung(p: Plan, jaehrlich: boolean): string {
  if (p.preis === null) return 'Preis nach Gespräch'
  if (p.preis === 0) return 'Ohne Karte, ohne Verpflichtung'
  if (jaehrlich) return `Jährliche Abrechnung: ${chf(betrag(p, 'jahr') as number)}`
  return 'Endpreis pro Monat'
}

export default function Preise() {
  const [intervall, setIntervall] = useState<Intervall>('monat')

  // Nur Pläne, die man heute wählen kann (Business ist abgelöst). Enterprise ist ein Gespräch und steht darunter.
  const plaene = PLAENE.filter(p => p.aktiv)
  const selbst = plaene.filter(p => p.preis !== null)
  const enterprise = plaene.find(p => p.preis === null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.6 }}
    >
      <p className="text-xs uppercase tracking-widest text-green mb-4">Preise</p>
      <h3 className="font-syne font-extrabold text-white tracking-tight leading-tight mb-3" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)' }}>
        Zahl nur, was du brauchst.
      </h3>
      <p className="text-white/50 font-light leading-relaxed max-w-xl mb-8">
        Der Plan richtet sich danach, wie viele Produkte du gleichzeitig zeigst. Gratis starten,
        bei Bedarf wechseln — ohne Einrichtungsgebühr.
      </p>

      <Zahlungsweise wert={intervall} setze={setIntervall} />

      {/* Die Anzahl Posts ist der eigentliche Unterschied zwischen den Plänen — deshalb steht sie gross im Vordergrund. */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {selbst.map((p, i) => {
          const gratis = p.preis === 0
          const jaehrlich = intervall === 'jahr' && hatJahrespreis(p)
          return (
            <motion.section
              key={p.id}
              aria-labelledby={`plan-${p.id}`}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.5 }}
              className={`rounded-2xl border p-5 sm:p-6 flex flex-col transition-colors ${
                gratis
                  ? 'border-green/30 bg-green/[0.06] hover:bg-green/[0.09]'
                  : 'border-white/8 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <div
                className={`font-syne font-extrabold tracking-tight leading-none ${gratis ? 'text-green' : 'text-white'}`}
                style={{ fontSize: 'clamp(2.2rem, 5vw, 3rem)', fontVariantNumeric: 'tabular-nums' }}
              >
                {p.limit}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-white/50 mt-1.5">
                Produktposts gleichzeitig
              </div>

              <div className={`h-px my-3.5 sm:my-4 ${gratis ? 'bg-green/25' : 'bg-white/[0.13]'}`} />

              <h4 id={`plan-${p.id}`} className="text-white font-semibold text-[15px]">{p.name}</h4>
              <div className="text-sm mt-0.5" style={{ fontVariantNumeric: 'tabular-nums' }}>
                <span className={gratis ? 'text-green font-semibold' : 'text-white/85 font-medium'}>{preisText(p, intervall)}</span>
                {p.preis ? <span className="text-white/50"> /Mt.</span> : null}
              </div>
              <p className="text-white/50 text-[13px] leading-snug mt-1">{abrechnung(p, jaehrlich)}</p>
              {jaehrlich && (
                <p className="text-white/50 text-[13px] leading-snug mt-0.5">
                  Du sparst <span className="font-semibold text-white/85">{chf(jahresErsparnis(p))}</span> pro Jahr
                </p>
              )}
              <p className="text-white/50 text-[13px] font-light leading-snug mt-2.5">Für: {p.fuer}</p>

              <div className="mt-5 pt-4 border-t border-white/[0.13]">
                <p className="text-[13px] font-semibold text-white mb-3">Dein Geschäft</p>
                <ul className="space-y-2.5">
                  {FUNKTIONEN.map(f => {
                    const ja = hatFunktion(p, f)
                    return ja && f.bald
                      ? <Spaeter key={f.id}>{f.text}</Spaeter>
                      : <Haken key={f.id} ja={ja}>{f.text}</Haken>
                  })}
                </ul>
              </div>
            </motion.section>
          )
        })}
      </div>

      {/* Enterprise ist kein Selbstbedienungs-Plan, sondern ein Gespräch — darum eine eigene Zeile statt einer vierten Karte. */}
      {enterprise && (
        <motion.section
          aria-label={enterprise.name}
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ delay: 0.28, duration: 0.5 }}
          className="mt-3 sm:mt-4 rounded-2xl border border-white/8 bg-white/[0.03] p-5 sm:p-6 flex flex-wrap items-center gap-x-8 gap-y-3"
        >
          <div className="font-syne font-extrabold text-white leading-none" style={{ fontSize: 'clamp(1.9rem, 4vw, 2.4rem)' }} aria-hidden="true">
            ∞
          </div>
          <div className="flex-1 min-w-[190px]">
            <div className="text-white font-semibold text-[15px]">{enterprise.name}</div>
            <div className="text-white/50 text-[13px] font-light">
              Unbegrenzt viele Posts · {enterprise.fuer}
            </div>
          </div>
          <div className="text-right">
            <div className="text-white/85 font-medium text-sm">{preisText(enterprise, intervall)}</div>
            <div className="text-white/50 text-[13px] font-light">{abrechnung(enterprise, false)}</div>
          </div>
        </motion.section>
      )}

      {/* Die Bedingungen — wie unter der Preistabelle der Webseite; die AGB (Artikel «Pläne, Preise und Laufzeit») haben das letzte Wort. */}
      <div className="text-white/50 text-xs font-light leading-relaxed mt-6 max-w-2xl space-y-1.5">
        <p>
          {intervall === 'jahr'
            ? 'Keine Einrichtungsgebühr. Jährlich im Voraus bezahlt, kündbar auf das Ende der laufenden Jahresperiode.'
            : 'Keine Einrichtungsgebühr. Monatlich kündbar.'}
        </p>
        <p>Posts über dem Limit werden unsichtbar, aber nicht gelöscht.</p>
        <p>
          {PREIS_FUSSNOTE} Ein Wechsel in einen grösseren Plan gilt sofort und wird anteilig verrechnet, ein Wechsel in einen
          kleineren Plan auf das Ende der laufenden Periode.
        </p>
      </div>
    </motion.div>
  )
}
