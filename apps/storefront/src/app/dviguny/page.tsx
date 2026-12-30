import type { Metadata } from 'next'
import { CatalogView } from '@/components/catalog/catalog-view'
import { uk } from '@/i18n/uk'
import { filterProducts, getFacets } from '@/lib/data'
import { parseFilters, type SearchParamsLike } from '@/lib/filters'
import { interpolate } from '@/lib/format'
import { SECTION_LABELS, sectionHref } from '@/lib/sections'

// Каталог читає живий Medusa Store API, тому рендеримо на кожен запит
export const dynamic = 'force-dynamic'

interface CatalogPageProps {
  searchParams: Promise<SearchParamsLike>
}

export async function generateMetadata({ searchParams }: CatalogPageProps): Promise<Metadata> {
  const filters = parseFilters(await searchParams)
  return {
    title: filters.code
      ? interpolate(uk.catalog.searchTitle, { code: filters.code })
      : uk.catalog.titles[filters.type],
    description: uk.catalog.seoText,
    alternates: { canonical: sectionHref(filters.type) },
    // Сторінки пагінації та пошуку (у VIN — дані клієнта) не індексуємо
    robots:
      filters.page > 1 || filters.code || filters.vin ? { index: false, follow: true } : undefined,
  }
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const filters = parseFilters(await searchParams)
  const { code, type } = filters
  const [result, facets] = await Promise.all([
    filterProducts(filters),
    getFacets(code ? undefined : type),
  ])
  const title = code ? interpolate(uk.catalog.searchTitle, { code }) : uk.catalog.titles[type]

  return (
    <CatalogView
      title={title}
      crumbs={[{ label: uk.nav.home, href: '/' }, { label: code ? title : SECTION_LABELS[type] }]}
      filters={filters}
      facets={facets}
      result={result}
      basePath="/dviguny"
    >
      <section className="mt-14 max-w-[760px]">
        <h2 className="text-[32px] leading-none md:text-h2">{uk.catalog.seoTitle}</h2>
        <p className="mt-4 text-[15px] leading-relaxed text-muted md:text-[16px]">
          {uk.catalog.seoText}
        </p>
      </section>
    </CatalogView>
  )
}
