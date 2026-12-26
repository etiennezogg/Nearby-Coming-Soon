'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { KANTONE } from '@/lib/kantone'
import { fensterErledigt } from '@/lib/fenster'

type Rolle = 'kunde' | 'verkäufer'

/* Das Formular der Warteliste: unten auf der Seite und im Fenster beim ersten Besuch.
   «anker»: Kommt jemand über einen Link mit #dabei-geschaeft, ist «Ich verkaufe» schon gewählt. */
export default function EmailSignup({ anker = false }: { anker?: boolean }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [kanton, setKanton] = useState('')
  const [gemeinde, setGemeinde] = useState('')
  const [rolle, setRolle] = useState<Rolle>('kunde')
  const [honeypot, setHoneypot] = useState('')
  const [stand, setStand] = useState<'offen' | 'sendet' | 'fertig'>('offen')
  const [fehler, setFehler] = useState('')

  useEffect(() => {
    if (!anker) return
    const lesen = () => { if (window.location.hash === '#dabei-geschaeft') setRolle('verkäufer') }
    lesen()
    window.addEventListener('hashchange', lesen)
    return () => window.removeEventListener('hashchange', lesen)
  }, [anker])

  async function senden(e: FormEvent) {
    e.preventDefault()
    if (stand === 'sendet') return
    if (!name.trim()) { setFehler('Bitte gib Deinen Namen ein.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setFehler('Bitte gib eine gültige E-Mail-Adresse ein.'); return }

    setStand('sendet')
    setFehler('')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, kanton, gemeinde, role: rolle, website: honeypot }),
      })
      if (res.ok) {
        fensterErledigt()
        setStand('fertig')
        return
      }
      setFehler(
        res.status === 429 ? 'Zu viele Versuche. Bitte warte eine Stunde.'
          : res.status === 400 ? 'Bitte prüfe Deine Angaben.'
            : 'Etwas ist schiefgelaufen. Bitte versuch es nochmals.',
      )
    } catch {
      setFehler('Keine Verbindung. Bitte prüfe Dein Internet und versuch es nochmals.')
    }
    setStand('offen')
  }

  if (stand === 'fertig') {
    return (
      <div role="status" className="flex items-center gap-3 rounded-2xl bg-green-light px-5 py-4 text-left text-base font-medium text-[#14532d]">
        <svg className="flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        Merci! Wir melden uns, sobald Nearby startet.
      </div>
    )
  }

  // 16 px (text-base) auch quer und am Computer: Mit weniger zoomt iPhone-Safari beim Antippen die Seite heran (auch im Querformat,
  // wo die Breite über 640 px liegt, darum kein «sm:text-sm»).
  const feld = 'w-full rounded-2xl border border-gray-300 bg-white px-5 py-3.5 text-base text-ink placeholder-gray-500 outline-none transition-colors focus:border-green focus:ring-2 focus:ring-green/30'

  return (
    <form onSubmit={senden} noValidate className="relative flex w-full flex-col gap-3 text-left">
      <div role="group" aria-label="Wer bist Du?" className="flex rounded-2xl bg-gray-100 p-1">
        {([['kunde', 'Ich kaufe ein'], ['verkäufer', 'Ich verkaufe']] as const).map(([r, text]) => (
          <button key={r} type="button" aria-pressed={rolle === r} onClick={() => setRolle(r)}
            className={`min-h-[44px] flex-1 rounded-xl px-2 text-sm font-medium leading-tight transition-colors ${rolle === r ? 'bg-white text-ink shadow-sm' : 'text-gray-600 hover:text-ink'}`}>
            {text}
          </button>
        ))}
      </div>
      <input type="text" name="name" autoComplete="name" maxLength={120} aria-label="Dein Name" required value={name} onChange={e => setName(e.target.value)} placeholder="Dein Name *" className={feld} />
      <input type="email" name="email" autoComplete="email" inputMode="email" autoCapitalize="none" maxLength={254} aria-label="Deine E-Mail-Adresse" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Deine E-Mail *" className={feld} />
      <div className="relative">
        <select name="kanton" aria-label="Kanton (optional)" value={kanton} onChange={e => setKanton(e.target.value)} className={`${feld} cursor-pointer appearance-none pr-11 ${kanton ? '' : '!text-gray-500'}`}>
          <option value="">Kanton (optional)</option>
          {KANTONE.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      <input type="text" name="gemeinde" maxLength={120} aria-label="Gemeinde (optional)" value={gemeinde} onChange={e => setGemeinde(e.target.value)} placeholder="Gemeinde (optional)" className={feld} />
      {/* Honeypot: Menschen sehen das Feld nicht, Bots füllen es aus. autoComplete aus, sonst trägt der Browser selbst etwas ein. */}
      <input type="text" name="website" autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute h-px w-px opacity-0" />
      {fehler && <p role="alert" className="text-sm text-red-700">{fehler}</p>}
      <button type="submit" disabled={stand === 'sendet'}
        className="min-h-[52px] w-full rounded-full bg-ink px-6 text-base font-semibold text-white transition-colors hover:bg-black disabled:opacity-60">
        {stand === 'sendet' ? 'Wird gesendet …' : 'Benachrichtigen'}
      </button>
      <p className="text-center text-[13px] leading-relaxed text-gray-600">
        Wir nutzen Deine Angaben nur, um Dich zu informieren, wenn Nearby startet.{' '}
        <a href="/datenschutz" className="relative underline underline-offset-2 after:absolute after:-inset-2 after:content-[''] hover:text-ink">Datenschutz</a>
      </p>
    </form>
  )
}
