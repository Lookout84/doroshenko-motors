'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/layout/logo'
import { ButtonLink } from '@/components/ui/button'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import type { NavItem } from '@/lib/nav'

interface MobileMenuProps {
  items: NavItem[]
  /** На головній додатково показуємо кнопку зворотного дзвінка. */
  showCallback?: boolean
}

/** Бургер + повноекранна панель меню (mobile/tablet). */
export function MobileMenu({ items, showCallback = false }: MobileMenuProps) {
  const [open, setOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={uk.common.menu}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-[#3a3f45] text-white xl:hidden"
      >
        <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="1" y1="1" x2="19" y2="1" />
            <line x1="1" y1="7" x2="19" y2="7" />
            <line x1="1" y1="13" x2="19" y2="13" />
          </g>
        </svg>
      </button>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={uk.common.menu}
        hidden={!open}
        className={cn('fixed inset-0 z-50 flex flex-col bg-ink xl:hidden', !open && 'hidden')}
      >
        <div className="flex items-center justify-between border-b border-line-dark px-4 py-[18px]">
          <Logo size="compact" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label={uk.common.close}
            className="flex h-11 w-11 items-center justify-center rounded-btn border border-[#3a3f45] text-white"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <line x1="1" y1="1" x2="15" y2="15" />
                <line x1="15" y1="1" x2="1" y2="15" />
              </g>
            </svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href} className="border-b border-line-dark">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="font-display block py-4 text-[26px] font-bold uppercase leading-none text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-line-dark p-4 pb-6">
          <a href={site.phoneHref} className="block text-[17px] font-semibold text-white">
            {site.phoneLabel}
          </a>
          {showCallback && (
            <ButtonLink href="/#callback" variant="accent" size="lg" className="w-full">
              {uk.common.callback}
            </ButtonLink>
          )}
        </div>
      </div>
    </>
  )
}
