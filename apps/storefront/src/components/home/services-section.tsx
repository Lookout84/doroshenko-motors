import Link from 'next/link'
import type { ReactNode } from 'react'
import { Container } from '@/components/ui/container'

interface ServiceTile {
  title: string
  text: string
  href: string
  icon: ReactNode
  accent?: boolean
}

function EngineIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <path
        d="M4 12h5V8h8v4h4l3 3h4v8h-4l-3 3h-9v-4H8l-4-4z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11 4h6M14 4v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function GearboxIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="3.4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M16 6v5M16 21v5M6 16h5M21 16h5M9 9l3.4 3.4M19.6 19.6L23 23M23 9l-3.4 3.4M12.4 19.6L9 23"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PartsIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <path
        d="M12 4h8v4h-2v3a6 6 0 1 1-4 0V8h-2z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M6 26h20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function InstallIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <path
        d="M20 4l8 8-4 4-3-3-9 9-5 1 1-5 9-9-3-3z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M5 27h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/** «Що ми пропонуємо»: три білі плитки + accent-плитка «Заміна двигуна». */
export function ServicesSection({ title, tiles }: { title: string; tiles: ServiceTile[] }) {
  return (
    <section className="py-11 md:py-20">
      <Container>
        <h2 className="text-[32px] leading-none md:text-h2">{title}</h2>

        <ul className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:mt-10">
          {tiles.map((tile) => (
            <li key={tile.href}>
              <Link
                href={tile.href}
                className={
                  tile.accent
                    ? 'flex min-h-[170px] flex-col justify-between rounded-card bg-accent p-7 text-ink transition-colors hover:bg-[#ff6f3c]'
                    : 'flex min-h-[170px] flex-col justify-between rounded-card border border-line bg-card p-7 text-ink transition-colors hover:border-ink'
                }
              >
                <span aria-hidden="true">{tile.icon}</span>
                <span>
                  <span className="font-display block text-[24px] leading-tight font-bold uppercase md:text-[28px]">
                    {tile.title}
                  </span>
                  <span className="mt-1.5 block text-[14px] leading-snug opacity-80">
                    {tile.text}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export const serviceIcons = {
  engines: <EngineIcon />,
  gearboxes: <GearboxIcon />,
  parts: <PartsIcon />,
  install: <InstallIcon />,
}
