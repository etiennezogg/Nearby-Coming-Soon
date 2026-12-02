/* ──────────────────────────────────────────────────────────────────────────
   Die Pläne der Coming-Soon-Seite — eine Kopie der Pläne der Webseite.

   Quelle: nearby-launch, src/lib/plaene.ts (Stand 02.12.2026). Preise, Jahrespreise, Post-Limits und die Funktionen je Plan
   müssen hier dasselbe sagen wie dort und wie die AGB der Webseite (Artikel «Pläne, Preise und Laufzeit»): Ändert sich dort
   etwas, ändert es sich hier mit, bis diese Seite von der Webseite abgelöst wird. Der Preisblock (src/components/Preise.tsx)
   liest nur aus dieser Datei: Eine Zahl wie «40 Posts» oder «CHF 24» steht dort nirgends von Hand.

   Kopiert ist nur, was die Seite zeigt: die Pläne, ihre Funktionen und die Rechenhilfen für Preise. Alles zu Konto, Datenbank
   und PayPal gibt es hier nicht.
   ────────────────────────────────────────────────────────────────────────── */

export type PlanId = 'free' | 'starter' | 'pro' | 'business' | 'enterprise'

/* Zahlungsweise eines bezahlten Plans. Free und Enterprise haben keine. */
export type Intervall = 'monat' | 'jahr'

export interface Plan {
  id: PlanId
  name: string
  /* Wie viele Posts gleichzeitig veröffentlicht sein dürfen. null = unbegrenzt (nur Enterprise). */
  limit: number | null
  /* Endpreis pro Monat in Franken — das, was der Kunde zahlt. null = nicht selbst buchbar. */
  preis: number | null
  /* Endpreis pro Jahr in Franken, wenn der Plan auch jährlich bezahlt werden kann. null = nur monatlich. */
  preisJahr: number | null
  fuer: string
  /* Noch buchbar? Ein abgelöster Plan taucht nicht mehr in der Auswahl auf. */
  aktiv: boolean
}

export const PLAENE: Plan[] = [
  { id: 'free',       name: 'Free',       limit: 5,    preis: 0,    preisJahr: null, fuer: 'Ausprobieren, SB-Hüsli',            aktiv: true },
  { id: 'starter',    name: 'Starter',    limit: 40,   preis: 29,   preisJahr: 288,  fuer: 'Hofladen, Bäckerei, Boutique',      aktiv: true },
  { id: 'pro',        name: 'Pro',        limit: 150,  preis: 59,   preisJahr: 588,  fuer: 'Grosses Sortiment, mehrere Abteilungen', aktiv: true },
  /* Abgelöst im Oktober 2026 — bleibt stehen, ist aber nicht mehr buchbar. */
  { id: 'business',   name: 'Business',   limit: 300,  preis: 79,   preisJahr: null, fuer: 'Grosse Läden, Boutiquen',           aktiv: false },
  { id: 'enterprise', name: 'Enterprise', limit: null, preis: null, preisJahr: null, fuer: 'Ketten, Filialisten',               aktiv: true },
]

/* Was ein Geschäft in einem Plan kann. Jede Funktion beginnt in einem Plan und gilt von da an in allen grösseren.
   «bald»: Die Funktion gibt es noch nicht. Die Seite zeigt sie in Klammern mit dem Vermerk «erst später verfügbar», ohne Haken
   («Nur bewerben, was es gibt»). */
export type FunktionId = 'karte' | 'zeiten' | 'gefunden' | 'auswertung' | 'karten'

export interface Funktion {
  id: FunktionId
  text: string
  /* Der kleinste Plan, der die Funktion hat. Alle grösseren haben sie auch. */
  ab: PlanId
  /* Gibt es noch nicht: erscheint in Klammern mit dem Vermerk «erst später verfügbar». */
  bald?: boolean
}

export const FUNKTIONEN: Funktion[] = [
  { id: 'karte',      text: 'Eintrag auf der Karte',                        ab: 'free' },
  { id: 'zeiten',     text: 'Öffnungszeiten und Beschreibung',              ab: 'free' },
  { id: 'gefunden',   text: 'Gefunden über Produkt, Name und Ort',          ab: 'starter' },
  { id: 'auswertung', text: 'Auswertung: Aufrufe, Routen und Likes',        ab: 'pro' },
  { id: 'karten',     text: 'Eigene Kundenkarten und Gutscheine hochladen', ab: 'pro', bald: true },
]

export function rang(id: PlanId): number {
  const i = PLAENE.findIndex(p => p.id === id)
  return i < 0 ? 0 : i
}

/* Hat dieser Plan die Funktion? Ja, wenn er so gross ist wie der Plan, ab dem sie gilt (Reihenfolge von PLAENE). */
export function hatFunktion(p: Plan, f: Funktion): boolean {
  return rang(p.id) >= rang(f.ab)
}

/* Kann dieser Plan auch jährlich bezahlt werden? */
export function hatJahrespreis(p: Plan): boolean {
  return p.aktiv && (p.preis ?? 0) > 0 && p.preisJahr !== null
}

/* Was der Kunde pro Zahlung überweist: pro Monat oder pro Jahr. */
export function betrag(p: Plan, i: Intervall): number | null {
  if (p.preis === null) return null
  return i === 'jahr' && hatJahrespreis(p) ? (p.preisJahr as number) : p.preis
}

/* Zum Vergleichen: was der Plan in dieser Zahlungsweise im Schnitt pro Monat kostet. */
export function preisProMonat(p: Plan, i: Intervall): number | null {
  const b = betrag(p, i)
  if (b === null) return null
  return i === 'jahr' && hatJahrespreis(p) ? b / 12 : b
}

/* Franken gespart, wenn man ein Jahr im Voraus statt zwölf Monate einzeln zahlt. */
export function jahresErsparnis(p: Plan): number {
  return hatJahrespreis(p) ? (p.preis as number) * 12 - (p.preisJahr as number) : 0
}

/* «Bis zu 17 %» — der grösste Rabatt aller Pläne, abgerundet, damit die Zahl nie mehr verspricht als gilt. */
export const MAX_ERSPARNIS_PROZENT = Math.floor(
  Math.max(
    0,
    ...PLAENE.filter(hatJahrespreis).map(p => (1 - (p.preisJahr as number) / ((p.preis as number) * 12)) * 100),
  ),
)

export function chf(n: number): string {
  return `CHF ${Number.isInteger(n) ? n : n.toFixed(2)}`
}

/* Die angezeigte Zahl ist immer der Endpreis. «inkl. MwSt.» darf erst daneben stehen, wenn Nearby mehrwertsteuerpflichtig ist
   (ab CHF 100'000 Umsatz); das Impressum sagt: nicht mehrwertsteuerpflichtig. */
export const MWST_PFLICHTIG = false

export const PREIS_FUSSNOTE = MWST_PFLICHTIG
  ? 'Alle Preise inkl. 8.1 % MwSt.'
  : 'Alle Preise sind Endpreise in Schweizer Franken.'

/* Der grosse Preis auf der Karte. Bei jährlicher Zahlung der Preis pro Monat, damit die Pläne vergleichbar bleiben —
   der Jahresbetrag steht darunter. */
export function preisText(p: Plan, i: Intervall = 'monat'): string {
  if (p.preis === null) return 'Auf Anfrage'
  if (p.preis === 0) return 'Gratis'
  return chf(preisProMonat(p, i) as number)
}
