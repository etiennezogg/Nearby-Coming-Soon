import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

const SEITE = 1000

export async function GET(req: NextRequest) {
  // Die Seite schickt das Passwort kodiert: In einem Header sind Umlaute sonst nicht erlaubt.
  const roh = req.headers.get('x-admin-key') ?? ''
  let passwort = roh
  try { passwort = decodeURIComponent(roh) } catch {}
  if (!process.env.ADMIN_KEY || (passwort !== process.env.ADMIN_KEY && roh !== process.env.ADMIN_KEY)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const schluessel = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !schluessel) return NextResponse.json({ error: 'config' }, { status: 500 })

  // Supabase gibt höchstens 1000 Zeilen je Anfrage zurück: seitenweise holen, sonst fehlen ab dem 1001. Eintrag die ältesten.
  const supabase = createClient(url, schluessel)
  const alle: unknown[] = []
  for (let von = 0; ; von += SEITE) {
    const { data, error } = await supabase.from('waitlist').select('*')
      .order('created_at', { ascending: false }).order('id').range(von, von + SEITE - 1)
    if (error) return NextResponse.json({ error: 'db_error' }, { status: 500 })
    alle.push(...data)
    if (data.length < SEITE) break
  }
  return NextResponse.json({ data: alle }, { headers: { 'Cache-Control': 'no-store' } })
}
