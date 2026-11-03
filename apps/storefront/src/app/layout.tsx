import type { Metadata } from 'next'
import './globals.css'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Doroshenko Motors — б/у автозапчастини',
    template: '%s — Doroshenko Motors',
  },
  description:
    'Двигуни, коробки передач та інші б/у автозапчастини в Україні. Заміна двигуна під ключ.',
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Doroshenko Motors',
    title: 'Doroshenko Motors — б/у автозапчастини',
    description:
      'Двигуни, коробки передач та інші б/у автозапчастини в Україні. Заміна двигуна під ключ.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className="h-full">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
