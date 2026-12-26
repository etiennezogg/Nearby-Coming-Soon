import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { KANTONE } from '@/lib/kantone'

/* Ratenbegrenzung im Arbeitsspeicher: IP → Zeitpunkte der gültigen Einträge in der letzten Stunde (Datenschutz 3.2).
   Gezählt wird erst, wenn die Angaben stimmen: Wer sich vertippt, sperrt sich nicht selbst aus. */
const eintraege = new Map<string, number[]>()
const FENSTER_MS = 60 * 60 * 1000
const MAX_JE_FENSTER = 3

function zuViele(ip: string): boolean {
  const jetzt = Date.now()
  for (const [k, zeiten] of Array.from(eintraege)) {
    const frisch = zeiten.filter(t => jetzt - t < FENSTER_MS)
    if (frisch.length) eintraege.set(k, frisch)
    else eintraege.delete(k)
  }
  const bisher = eintraege.get(ip) ?? []
  if (bisher.length >= MAX_JE_FENSTER) return true
  eintraege.set(ip, [...bisher, jetzt])
  return false
}

const text = (x: unknown): string => (typeof x === 'string' ? x.trim() : '')

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }

  // Honeypot: Bots füllen dieses Feld aus, Menschen sehen es nicht.
  if (body.website) return NextResponse.json({ ok: true })

  // Kanton und Gemeinde sind freiwillig (und in der Tabelle leer erlaubt): Nur Name und E-Mail sind Pflicht.
  const name = text(body.name)
  const email = text(body.email).toLowerCase()   // sonst stünde dieselbe Adresse gross und klein geschrieben doppelt in der Liste
  const kanton = text(body.kanton)
  const gemeinde = text(body.gemeinde)
  const role = body.role === 'verkäufer' ? 'verkäufer' : 'kunde'

  if (
    !name || name.length > 120 || gemeinde.length > 120 || email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (kanton && !KANTONE.includes(kanton))
  ) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unbekannt'
  if (zuViele(ip)) return NextResponse.json({ error: 'rate_limit' }, { status: 429 })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const schluessel = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !schluessel) {
    console.error('Warteliste: Supabase-Zugang fehlt')
    return NextResponse.json({ error: 'db_error' }, { status: 500 })
  }

  const { error } = await createClient(url, schluessel).from('waitlist').insert({
    name, email, kanton: kanton || null, gemeinde: gemeinde || null, role,
  })

  // 23505: Die Adresse steht schon in der Liste. Für die Person ist das ein Erfolg.
  if (error && error.code !== '23505') {
    console.error('Warteliste: Eintrag fehlgeschlagen', error.code)
    return NextResponse.json({ error: 'db_error' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
