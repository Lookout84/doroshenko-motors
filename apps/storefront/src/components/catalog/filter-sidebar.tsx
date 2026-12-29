'use client'

import { usePathname, useRouter } from 'next/navigation'
import { FilterPanel } from '@/components/catalog/filter-panel'
import { uk } from '@/i18n/uk'
import type { CatalogFacetsDto } from '@/lib/api'
import { buildQuery, catalogHref, clearFilters, type CatalogFilters } from '@/lib/filters'

interface FilterSidebarProps {
  filters: CatalogFilters
  facets: CatalogFacetsDto
  resultCount: number
}

/** Сайдбар фільтрів (desktop ≥ 768). */
export function FilterSidebar({ filters, facets, resultCount }: FilterSidebarProps) {
  const router = useRouter()
  const pathname = usePathname()

  function apply(next: CatalogFilters) {
    router.push(catalogHref({ ...next, page: 1 }, pathname))
  }

  function reset() {
    router.push(catalogHref(clearFilters(filters), pathname))
  }

  return (
    <div className="rounded-panel border border-line bg-card p-6">
      <h2 className="text-[26px] leading-none">{uk.catalog.filters}</h2>
      <div className="mt-[18px]">
        <FilterPanel
          key={buildQuery(filters)}
          variant="sidebar"
          filters={filters}
          facets={facets}
          initialCount={resultCount}
          onApply={apply}
          onReset={reset}
        />
      </div>
    </div>
  )
}
