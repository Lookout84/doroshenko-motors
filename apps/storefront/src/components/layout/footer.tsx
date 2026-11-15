import Link from 'next/link'
import { Logo } from '@/components/layout/logo'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'

const CATALOG_LINKS = [
  { label: uk.nav.engines, href: '/dviguny' },
  { label: uk.nav.gearboxes, href: '/dviguny?type=gearbox' },
  { label: uk.nav.parts, href: '/dviguny?type=part' },
]

const CLIENT_LINKS = [
  { label: uk.footer.warrantyAndReturn, href: '/#warranty' },
  { label: uk.footer.deliveryAndPayment, href: '/#delivery' },
  { label: uk.nav.replacement, href: '/zamina-dviguna' },
]

function ColumnTitle({ children }: { children: string }) {
  return (
    <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white">{children}</p>
  )
}

interface FooterProps {
  variant?: 'full' | 'compact'
}

/** Футер головної — 4 колонки; інші сторінки — компактний рядок. */
export function Footer({ variant = 'compact' }: FooterProps) {
  if (variant === 'compact') {
    return (
      <footer className="bg-ink text-muted-dark">
        <Container className="flex flex-col gap-2 py-6 text-[14px] md:flex-row md:items-center md:justify-between">
          <Logo size="compact" />
          <p>
            <a href={site.phoneHref} className="text-white hover:underline">
              {site.phoneLabel}
            </a>
            {' · '}
            {site.city}, {site.address} · {site.workHours}
          </p>
        </Container>
      </footer>
    )
  }

  return (
    <footer id="contacts" className="bg-ink text-muted-dark">
      <Container className="grid gap-10 py-12 md:grid-cols-2 md:py-16 xl:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-[240px] text-[14px]">{uk.footer.brandNote}</p>
        </div>

        <nav aria-label={uk.footer.catalog}>
          <ColumnTitle>{uk.footer.catalog}</ColumnTitle>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            {CATALOG_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={uk.footer.clients}>
          <ColumnTitle>{uk.footer.clients}</ColumnTitle>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            {CLIENT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <ColumnTitle>{uk.footer.contacts}</ColumnTitle>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            <li>
              <a href={site.phoneHref} className="text-white hover:underline">
                {site.phoneLabel}
              </a>
            </li>
            <li>
              {site.city}, {site.address}
            </li>
            <li>{site.workHours}</li>
          </ul>
        </div>
      </Container>
    </footer>
  )
}
