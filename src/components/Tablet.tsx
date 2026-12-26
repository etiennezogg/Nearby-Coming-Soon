'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { FARBEN, Kartenausschnitt, SuchVorschau, type Punkt } from './Vorschau'

/* Ein Beispiel: Arten von Geschäften statt erfundener Namen. Die Farbe verbindet das Produkt mit seinem Punkt auf der Karte. */
const PRODUKTE = [
  { name: 'Bio-Matcha, 30 g', preis: 'CHF 18.90', laden: 'Teeladen', farbe: FARBEN.laden, bild: '/matcha-1.webp', x: 1120, y: 705 },
  { name: 'Matcha, frisch zubereitet', preis: 'CHF 6.50', laden: 'Café', farbe: FARBEN.gastro, bild: '/matcha-2.webp', x: 1205, y: 742 },
  { name: 'Matcha-Latte-Pulver', preis: 'CHF 12.80', laden: 'Hofladen', farbe: FARBEN.hofladen, bild: '/matcha-3.webp', x: 1142, y: 625 },
  { name: 'Matcha Premium, 50 g', preis: 'CHF 24.50', laden: 'Marktstand', farbe: FARBEN.marktstand, bild: '/matcha-4.webp', x: 1290, y: 668 },
]

const PUNKTE: Punkt[] = [
  ...PRODUKTE.map((p): Punkt => ({ x: p.x, y: p.y, farbe: p.farbe, name: p.laden, treffer: true, links: p.laden === 'Marktstand' })),
  { x: 1412, y: 730, farbe: FARBEN.dienstleister }, { x: 1052, y: 790, farbe: FARBEN.dienstleister }, { x: 1010, y: 640, farbe: FARBEN.freizeit },
  { x: 1480, y: 640, farbe: FARBEN.laden }, { x: 900, y: 720, farbe: FARBEN.hofladen }, { x: 1385, y: 590, farbe: FARBEN.freizeit },
]

/* Liegt nach hinten gekippt und richtet sich beim Scrollen auf, bis es in der Bildschirmmitte steht. */
export default function Tablet() {
  const platz = useRef<HTMLDivElement>(null)
  const ruhig = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: platz, offset: ['start end', 'center center'] })
  const kippen = useTransform(scrollYProgress, [0.2, 1], [28, 0])
  const groesse = useTransform(scrollYProgress, [0.2, 1], [0.88, 1])
  return (
    <div ref={platz} className="mx-auto mt-10 w-full max-w-[1080px] px-3 sm:px-8 lg:mt-14" style={{ perspective: '1000px' }}>
      <motion.div
        style={{ ...(ruhig ? {} : { rotateX: kippen, scale: groesse }), boxShadow: '0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026' }}
        className="rounded-[30px] border-4 border-[#6c6c6c] bg-[#222] p-2 md:p-3"
      >
        <div className="flex h-[500px] flex-col overflow-hidden rounded-[20px] bg-white md:h-[620px]">
          <Kartenausschnitt spaet mitte={[1205, 690]} zoom={1.15} fokus={['46%', '60%']} hinweis="bottom-2 right-2" punkte={PUNKTE} className="min-h-0 flex-1">
            <div className="absolute inset-x-3 top-3 md:inset-x-5 md:top-5"><SuchVorschau begriff="Matcha" ort="Zug" kompakt /></div>
          </Kartenausschnitt>
          <ul aria-label="Beispiel: Matcha in Zug" className="flex snap-x scroll-px-3 gap-2.5 overflow-x-auto p-3 [scrollbar-width:none] md:grid md:grid-cols-4 md:gap-3 md:p-4 [&::-webkit-scrollbar]:hidden">
            {PRODUKTE.map(p => (
              <li key={p.name} className="w-[150px] flex-shrink-0 snap-start overflow-hidden rounded-[14px] border border-[#ececea] md:w-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.bild} alt="" loading="lazy" width={640} height={427} draggable={false} className="h-[92px] w-full object-cover md:h-[120px]" />
                <div className="px-3 pb-3 pt-2">
                  <p className="text-[13px] font-semibold leading-tight md:text-sm">{p.name}</p>
                  <p className="mt-1 text-[13px] font-bold md:text-sm">{p.preis}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
                    <span aria-hidden="true" className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ background: p.farbe }} />{p.laden}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  )
}
