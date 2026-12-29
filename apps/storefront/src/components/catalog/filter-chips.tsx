'use client'

import { usePathname, useRouter } from 'next/navigation'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { buildQuery, type CatalogFilters } from '@/lib/filters'

interface ChipDescriptor {
  key: string
  label: string
  next: CatalogFilters
}

function buildChips(
  filters: CatalogFilters,
  makes: ReadonlyArray<{ slug: string; name: string }>
): ChipDescriptor[] {
  const chips: ChipDescriptor[] = []
  const makeName = makes.find((make) => make.slug === filters.make)?.name

  if (filters.make) {
    chips.push({
      key: 'make',
      label: makeName ?? filters.make,
      next: { ...filters, make: undefined, model: undefined },
    })
  }
  if (filters.model) {
    chips.push({ key: 'model', label: filters.model, next: { ...filters, model: undefined } })
  }
  if (filters.year) {
    chips.push({ key: 'year', label: String(filters.year), next: { ...filters, year: undefined } })
  }
  for (const volume of filters.volumes) {
    chips.push({
      key: `volume-${volume}`,
      label: `${volume} л`,
      next: { ...filters, volumes: filters.volumes.filter((entry) => entry !== volume) },
    })
  }
  for (const fuel of filters.fuels) {
    chips.push({
      key: `fuel-${fuel}`,
      label: uk.filters.fuels[fuel],
      next: { ...filters, fuels: filters.fuels.filter((entry) => entry !== fuel) },
    })
  }
  if (filters.priceFrom) {
    chips.push({
      key: 'priceFrom',
      label: `${uk.filters.priceFrom}: ${filters.priceFrom}`,
      next: { ...filters, priceFrom: undefined },
    })
  }
  if (filters.priceTo) {
    chips.push({
      key: 'priceTo',
      label: `${uk.filters.priceTo}: ${filters.priceTo}`,
      next: { ...filters, priceTo: undefined },
    })
  }
  if (filters.mileageTo) {
    chips.push({
      key: 'mileageTo',
      label: `${uk.filters.mileageTo}: ${filters.mileageTo}`,
      next: { ...filters, mileageTo: undefined },
    })
  }
  if (filters.hasVideo) {
    chips.push({
      key: 'video',
      label: uk.filters.hasVideoShort,
      next: { ...filters, hasVideo: false },
    })
  }
  if (filters.inStockOnly) {
    chips.push({
      key: 'stock',
      label: uk.filters.inStockOnlyShort,
      next: { ...filters, inStockOnly: false },
    })
  }

  return chips
}

function CloseIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <line x1="1" y1="1" x2="9" y2="9" />
        <line x1="9" y1="1" x2="1" y2="9" />
      </g>
    </svg>
  )
}

interface FilterChipsProps {
  filters: CatalogFilters
  makes: ReadonlyArray<{ slug: string; name: string }>
  className?: string
}

/** Активні фільтри чипами; клік по чипу знімає фільтр одразу. */
export function FilterChips({ filters, makes, className }: FilterChipsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const chips = buildChips(filters, makes)

  if (chips.length === 0) {
    return null
  }

  function navigate(next: CatalogFilters) {
    router.replace(`${pathname}${buildQuery({ ...next, page: 1 })}`, { scroll: false })
  }

  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto', className)}>
      <ul className="flex shrink-0 items-center gap-2">
        {chips.map((chip) => (
          <li key={chip.key}>
            <button
              type="button"
              onClick={() => navigate(chip.next)}
              aria-label={`${chip.label} — ${uk.common.removeFilter}`}
              className="flex h-9 items-center gap-2 rounded-[18px] border border-ink px-3 text-[14px] whitespace-nowrap text-ink"
            >
              {chip.label}
              <CloseIcon />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() =>
          navigate({
            ...filters,
            ...{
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
            },
          })
        }
        className="h-9 shrink-0 px-2 text-[14px] text-muted underline underline-offset-4 hover:text-ink"
      >
        {uk.common.reset}
      </button>
    </div>
  )
}
