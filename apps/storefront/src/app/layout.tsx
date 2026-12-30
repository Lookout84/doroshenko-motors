import type { Metadata } from 'next'
import { Inter, Oswald } from 'next/font/google'
import './globals.css'
import { SITE_URL } from '@/lib/site'

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

// Дисплейний шрифт (заголовки, ціни, логотип). Barlow Condensed немає кирилиці,
// тому використовуємо Oswald — вузьке готичне накреслення з повною підтримкою
// латиниці й кирилиці в одному файлі.
const oswald = Oswald({
  subsets: ['latin', 'cyrillic'],
  weight: ['600', '700'],
  variable: '--font-display-face',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Doroshenko Motors — контрактні двигуни та КПП',
    template: '%s | Doroshenko Motors',
  },
  description:
    'Контрактні б/в двигуни та коробки передач з Європи: відео запуску, VIN донора, гарантія. Заміна двигуна під ключ.',
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Doroshenko Motors',
    title: 'Doroshenko Motors — контрактні двигуни та КПП',
    description:
      'Контрактні б/в двигуни та коробки передач з Європи: відео запуску, VIN донора, гарантія. Заміна двигуна під ключ.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${inter.variable} ${oswald.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  )
}
