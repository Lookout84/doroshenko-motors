import Link from 'next/link'
import type { Locale } from '@doroshenko-motors/shared'
import { CartLink } from '@/components/cart-link'
import type { Dictionary } from '@/i18n/dictionaries'

interface HeaderProps {
  locale: Locale
  dict: Dictionary
}

export function Header({ locale, dict }: HeaderProps) {
  const catalogLinks = [
    { label: dict.header.nav.engines, href: `/${locale}/catalog?type=engine` },
    { label: dict.header.nav.gearboxes, href: `/${locale}/catalog?type=gearbox` },
    { label: dict.header.nav.parts, href: `/${locale}/catalog?type=part` },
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
          {catalogLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={`/${locale}/services`}
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            {dict.header.nav.service}
          </Link>
        </nav>
        <div className="flex items-center gap-6">
          <form action={`/${locale}/search`} className="hidden md:block">
            <input
              type="search"
              name="q"
              placeholder={dict.search.placeholder}
              className="w-44 rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
            />
          </form>
          <CartLink locale={locale} label={dict.cart.title} />
          <a
            href={`tel:${dict.header.phone.replace(/\s/g, '')}`}
            className="text-sm font-semibold text-zinc-900"
          >
            {dict.header.phone}
          </a>
        </div>
      </div>
    </header>
  )
}
