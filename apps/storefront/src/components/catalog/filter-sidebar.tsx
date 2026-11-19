'use client'

import { usePathname, useRouter } from 'next/navigation'
import { FilterPanel } from '@/components/catalog/filter-panel'
import { uk } from '@/i18n/uk'
import { buildQuery, type CatalogFilters } from '@/lib/filters'

interface FilterSidebarProps {
  filters: CatalogFilters
}

/** Сайдбар фільтрів (desktop ≥ 768). */
export function FilterSidebar({ filters }: FilterSidebarProps) {
  const router = useRouter()
  const pathname = usePathname()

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
    <div className="rounded-panel border border-line bg-card p-6">
      <h2 className="text-[26px] leading-none">{uk.catalog.filters}</h2>
      <div className="mt-[18px]">
        <FilterPanel
          key={buildQuery(filters)}
          variant="sidebar"
          filters={filters}
          onApply={apply}
          onReset={reset}
        />
      </div>
    </div>
  )
}
