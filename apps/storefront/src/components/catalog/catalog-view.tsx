import type { ReactNode } from 'react'
import { FilterChips } from '@/components/catalog/filter-chips'
import { FilterSheet } from '@/components/catalog/filter-sheet'
import { FilterSidebar } from '@/components/catalog/filter-sidebar'
import { Pagination } from '@/components/catalog/pagination'
import { ProductCard } from '@/components/catalog/product-card'
import { SortSelect } from '@/components/catalog/sort-select'
import { PageShell } from '@/components/layout/page-shell'
import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import type { CatalogFacetsDto } from '@/lib/api'
import type { CatalogResult } from '@/lib/data'
import type { CatalogFilters } from '@/lib/filters'
import { interpolate, plural } from '@/lib/format'
import { makeFromVin } from '@/lib/vin'

function PhoneLink() {
  return (
    <a
      href={site.phoneHref}
      className="font-semibold whitespace-nowrap text-ink underline underline-offset-4"
    >
      {site.phoneLabel}
    </a>
  )
}

/** Пояснення до підбору за VIN: що визначено автоматично, а що підтвердить менеджер. */
function VinNotice({ vin }: { vin: string }) {
  const make = makeFromVin(vin)
  return (
    <p className="mt-6 rounded-card border border-line bg-card p-4 text-[15px] leading-relaxed text-ink">
      {make
        ? interpolate(uk.catalog.vin.known, { vin, make: make.name })
        : interpolate(uk.catalog.vin.unknown, { vin })}{' '}
      <PhoneLink />
    </p>
  )
}

interface CatalogViewProps {
  title: string
  crumbs: Crumb[]
  filters: CatalogFilters
  facets: CatalogFacetsDto
  result: CatalogResult
  /** /dviguny або /dviguny/[make] — для посилань пагінації. */
  basePath: string
  children?: ReactNode
}

/** Спільна верстка каталогу для /dviguny і /dviguny/[make]. */
export function CatalogView({
  title,
  crumbs,
  filters,
  facets,
  result,
  basePath,
  children,
}: CatalogViewProps) {
  return (
    <PageShell>
      <Container className="py-6 md:py-8">
        <Breadcrumbs items={crumbs} />

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <h1 className="min-w-0 text-[40px] leading-none break-words md:text-h1">{title}</h1>
          <p className="text-[14px] text-muted">
            {interpolate(uk.catalog.found, {
              count: result.total,
              word: plural(result.total, uk.catalog.foundWord[filters.type]),
            })}
          </p>
        </div>

        {filters.vin && <VinNotice vin={filters.vin} />}

        <div className="mt-6 flex gap-8">
          <aside className="hidden w-[280px] shrink-0 md:block">
            <FilterSidebar filters={filters} facets={facets} resultCount={result.total} />
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mt-1 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3 md:hidden">
                <FilterSheet filters={filters} facets={facets} resultCount={result.total} />
                <SortSelect filters={filters} className="flex-1" />
              </div>

              <FilterChips filters={filters} makes={facets.makes} className="md:min-w-0" />

              <SortSelect filters={filters} className="hidden shrink-0 md:block" />
            </div>

            {result.items.length === 0 ? (
              <p className="mt-10 text-muted">
                {filters.code ? (
                  <>
                    {interpolate(uk.catalog.codeEmpty, { code: filters.code })} <PhoneLink />
                  </>
                ) : (
                  uk.catalog.resultEmpty
                )}
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            <Pagination
              filters={filters}
              page={result.page}
              pageCount={result.pageCount}
              basePath={basePath}
            />
          </div>
        </div>

        {children}
      </Container>
    </PageShell>
  )
}
