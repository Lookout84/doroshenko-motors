'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { FilterPanel } from '@/components/catalog/filter-panel'
import { uk } from '@/i18n/uk'
import type { CatalogFacetsDto } from '@/lib/api'
import { cn } from '@/lib/cn'
import { buildQuery, countActiveFilters, type CatalogFilters } from '@/lib/filters'

function FunnelIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M1.5 2.5h13l-5 6v5l-3 1.5v-6.5l-5-6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <line x1="1" y1="1" x2="15" y2="15" />
        <line x1="15" y1="1" x2="1" y2="15" />
      </g>
    </svg>
  )
}

interface FilterSheetProps {
  filters: CatalogFilters
  facets: CatalogFacetsDto
  resultCount: number
  className?: string
}

/** Кнопка «Фільтри (N)» + нижня шторка з фільтрами (mobile < 768). */
export function FilterSheet({ filters, facets, resultCount, className }: FilterSheetProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const activeCount = countActiveFilters(filters)

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], select, input, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function apply(next: CatalogFilters) {
    router.push(`${pathname}${buildQuery({ ...next, page: 1 })}`)
  }

  function reset() {
    router.push(
      `${pathname}${buildQuery({
        ...filters,
        make: undefined,
        model: undefined,
        year: undefined,
        volumes: [],
        fuels: [],
        priceFrom: undefined,
        priceTo: undefined,
        mileageTo: undefined,
        hasVideo: false,
        inStockOnly: false,
        page: 1,
      })}`
    )
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          'inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-ink px-4 text-[14px] font-semibold text-white',
          className
        )}
      >
        <FunnelIcon />
        {uk.catalog.filterButton.replace('{count}', String(activeCount))}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden">
          <button
            type="button"
            aria-label={uk.common.close}
            onClick={close}
            className="absolute inset-0 bg-[rgba(15,17,19,0.6)]"
            tabIndex={-1}
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-sheet-title"
            className="relative flex max-h-[88%] w-full min-h-0 flex-col overflow-hidden rounded-t-[16px] bg-card shadow-[0_-8px_24px_rgba(15,17,19,0.18)]"
          >
            <div className="flex justify-center pt-2">
              <span aria-hidden="true" className="h-1 w-10 rounded-full bg-field-border" />
            </div>
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <h2 id="filter-sheet-title" className="text-[30px] leading-none">
                {uk.catalog.filters}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label={uk.common.close}
                className="flex h-11 w-11 items-center justify-center rounded-btn border border-field-border text-ink"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col">
              <FilterPanel
                key={buildQuery(filters)}
                variant="sheet"
                filters={filters}
                facets={facets}
                initialCount={resultCount}
                onApply={apply}
                onReset={reset}
                onApplied={close}
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
