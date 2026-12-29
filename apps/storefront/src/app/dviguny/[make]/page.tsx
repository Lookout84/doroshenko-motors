import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FilterChips } from '@/components/catalog/filter-chips'
import { FilterSheet } from '@/components/catalog/filter-sheet'
import { FilterSidebar } from '@/components/catalog/filter-sidebar'
import { Pagination } from '@/components/catalog/pagination'
import { ProductCard } from '@/components/catalog/product-card'
import { SortSelect } from '@/components/catalog/sort-select'
import { PageShell } from '@/components/layout/page-shell'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { uk } from '@/i18n/uk'
import { filterProducts, getFacets } from '@/lib/data'
import { parseFilters, type SearchParamsLike } from '@/lib/filters'
import { interpolate, plural } from '@/lib/format'

export const dynamic = 'force-dynamic'

interface MakePageProps {
  params: Promise<{ make: string }>
  searchParams: Promise<SearchParamsLike>
}

export async function generateMetadata({ params }: MakePageProps): Promise<Metadata> {
  const { make } = await params
  const facets = await getFacets()
  const makeName = facets.makes.find((entry) => entry.slug === make)?.name
  if (!makeName) {
    return { title: uk.catalog.notFound, robots: { index: false, follow: true } }
  }
  return {
    title: `${uk.nav.engines} ${makeName}`,
    description: `${uk.catalog.titles.engine} ${makeName}. ${uk.catalog.seoText}`,
    alternates: { canonical: `/dviguny/${make}` },
  }
}

/** Каталог із зафіксованою маркою — чистий шлях без дублювання марки в query. */
export default async function MakePage({ params, searchParams }: MakePageProps) {
  const { make } = await params
  const filters = { ...parseFilters(await searchParams), make }
  const [result, facets] = await Promise.all([filterProducts(filters), getFacets(filters.type)])
  const makeName = facets.makes.find((entry) => entry.slug === make)?.name

  if (!makeName) {
    notFound()
  }

  return (
    <PageShell>
      <Container className="py-6 md:py-8">
        <Breadcrumbs
          items={[
            { label: uk.nav.home, href: '/' },
            { label: uk.nav.engines, href: '/dviguny' },
            { label: makeName },
          ]}
        />

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-[40px] leading-none md:text-h1">
            {uk.nav.engines} {makeName}
          </h1>
          <p className="text-[14px] text-muted">
            {interpolate(uk.catalog.found, {
              count: result.total,
              word: plural(result.total, uk.catalog.foundWord[filters.type]),
            })}
          </p>
        </div>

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
              <p className="mt-10 text-muted">{uk.catalog.resultEmpty}</p>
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
              basePath={`/dviguny/${make}`}
            />
          </div>
        </div>
      </Container>
    </PageShell>
  )
}
