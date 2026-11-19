'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useId } from 'react'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { buildQuery, SORT_KEYS, type CatalogFilters, type SortKey } from '@/lib/filters'

interface SortSelectProps {
  filters: CatalogFilters
  className?: string
}

/** Сортування: нативний select, стан завжди в URL. */
export function SortSelect({ filters, className }: SortSelectProps) {
  const router = useRouter()
  const pathname = usePathname()
  const id = useId()

  function handleChange(value: string) {
    const sort = value as SortKey
    router.replace(`${pathname}${buildQuery({ ...filters, sort, page: 1 })}`, { scroll: false })
  }

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {uk.catalog.sort}
      </label>
      <select
        id={id}
        value={filters.sort}
        onChange={(event) => handleChange(event.target.value)}
        className="h-11 w-full appearance-none rounded-btn border border-field-border bg-card pr-9 pl-3 text-[14px] text-ink md:w-[220px]"
      >
        {SORT_KEYS.map((key) => (
          <option key={key} value={key}>
            {uk.sort[key]}
          </option>
        ))}
      </select>
      <svg
        width="12"
        height="8"
        viewBox="0 0 12 8"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink"
      >
        <path
          d="M1 1l5 5 5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}
