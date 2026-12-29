'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import EmailSignup from './EmailSignup'
import { fensterErledigt, istFensterErledigt } from '@/lib/fenster'

const NACH_MS = 15000

/* Das Fenster beim ersten Besuch: 15 Sekunden nach dem Öffnen, einmal je Sitzung. Es kommt nicht, wenn man sich schon eingetragen
   hat, und wartet, solange jemand gerade ein Feld ausfüllt. */
export default function ErstesFenster() {
  const [offen, setOffen] = useState(false)

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const zeigen = () => {
      if (istFensterErledigt()) return
      if (document.activeElement?.matches('input, select')) { t = setTimeout(zeigen, NACH_MS); return }
      setOffen(true)
    }
    t = setTimeout(zeigen, NACH_MS)
    return () => clearTimeout(t)
  }, [])

  const schliessen = () => {
    setOffen(false)
    fensterErledigt()
  }

  useEffect(() => {
    if (!offen) return
    const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') schliessen() }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', taste)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', taste)
    }
  }, [offen])

  return (
    <AnimatePresence>
      {offen && (
        <motion.div
          key="fenster"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          role="dialog" aria-modal="true" aria-labelledby="fenster-titel"
          className="fixed inset-0 z-[999] overflow-y-auto overscroll-contain"
          style={{ backdropFilter: 'blur(8px)', background: 'rgba(0,0,0,0.35)' }}
          onClick={schliessen}
        >
          {/* Das Fenster scrollt selbst, wenn der Bildschirm zu niedrig ist (kleine Handys, Querformat): Überschrift, Schliessen-Knopf
              und Knopf «Benachrichtigen» sind immer erreichbar, nichts ist oben oder unten abgeschnitten. */}
          <div className="flex min-h-full items-center justify-center px-3 py-3 sm:px-4 sm:py-4">
            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="h-1.5 w-full bg-green" />
              <div className="px-5 pb-6 pt-6 sm:px-6 sm:pb-8 sm:pt-7 md:px-10">
                <button type="button" onClick={schliessen} aria-label="Schliessen" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-gray-500 transition-colors hover:text-ink">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-green/10 px-3 py-1 text-xs font-medium text-[#15803d]">
                  <span className="h-1.5 w-1.5 rounded-full bg-green" />
                  Kommt bald
                </p>
                <h2 id="fenster-titel" className="mb-2 font-syne text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
                  Dein Lieblingsprodukt liegt{' '}<br className="hidden sm:block" />um die Ecke. Finde es.
                </h2>
                <p className="mb-5 text-sm font-medium leading-relaxed text-gray-600 sm:mb-6">
                  Kein Spam, kein Abo. Nur eine <span className="whitespace-nowrap">E-Mail</span>, wenn Nearby startet.
                </p>
                <EmailSignup />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
