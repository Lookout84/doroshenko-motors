import Link from 'next/link'
import type { Locale } from '@doroshenko-motors/shared'
import type { Dictionary } from '@/i18n/dictionaries'

interface HeaderProps {
  locale: Locale
  dict: Dictionary
}

export function Header({ locale, dict }: HeaderProps) {
  // Маршрути каталогу (двигуни, КПП, запчастини, сервіс) додаються в наступних ітераціях.
  const upcoming = [
    dict.header.nav.engines,
    dict.header.nav.gearboxes,
    dict.header.nav.parts,
    dict.header.nav.service,
  ]

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href={`/${locale}`} className="text-lg font-bold text-zinc-900">
          Doroshenko Motors
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href={`/${locale}`}
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            {dict.header.nav.home}
          </Link>
          {upcoming.map((label) => (
            <span key={label} className="text-sm font-medium text-zinc-400" title="Скоро">
              {label}
            </span>
          ))}
        </nav>
        <a
          href={`tel:${dict.header.phone.replace(/\s/g, '')}`}
          className="text-sm font-semibold text-zinc-900"
        >
          {dict.header.phone}
        </a>
      </div>
    </header>
  )
}
