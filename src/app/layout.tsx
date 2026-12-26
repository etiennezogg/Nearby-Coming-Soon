import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://nearby-switzerland.ch'),
  title: 'Nearby — Finde es gleich um die Ecke',
  description: 'Finde Produkte in Geschäften in Deiner Nähe. Nearby startet am 1. Januar 2027 in der Schweiz.',
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Nearby — Finde es gleich um die Ecke',
    description: 'Finde Produkte in Geschäften in Deiner Nähe. Nearby startet am 1. Januar 2027 in der Schweiz.',
    url: 'https://nearby-switzerland.ch',
    siteName: 'Nearby',
    images: [
      {
        url: 'https://nearby-switzerland.ch/og-nearby.jpg',
        width: 1200,
        height: 630,
        alt: 'Nearby — Finde es gleich um die Ecke',
      },
    ],
    locale: 'de_CH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nearby — Finde es gleich um die Ecke',
    description: 'Finde Produkte in Geschäften in Deiner Nähe. Nearby startet am 1. Januar 2027 in der Schweiz.',
    images: ['https://nearby-switzerland.ch/og-nearby.jpg'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
