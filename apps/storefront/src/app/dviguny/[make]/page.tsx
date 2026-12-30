import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CatalogView } from '@/components/catalog/catalog-view'
import { uk } from '@/i18n/uk'
import { filterProducts, getFacets } from '@/lib/data'
import { parseFilters, type SearchParamsLike } from '@/lib/filters'
import { SECTION_LABELS, sectionHref } from '@/lib/sections'

export const dynamic = 'force-dynamic'

interface MakePageProps {
  params: Promise<{ make: string }>
  searchParams: Promise<SearchParamsLike>
}

/** Марку шукаємо в усіх розділах: для Toyota може бути КПП, але не бути двигунів. */
async function findMakeName(slug: string): Promise<string | null> {
  const facets = await getFacets()
  return facets.makes.find((entry) => entry.slug === slug)?.name ?? null
}

export async function generateMetadata({ params, searchParams }: MakePageProps): Promise<Metadata> {
  const { make } = await params
  const { type, page, code } = parseFilters(await searchParams)
  const makeName = await findMakeName(make)
  if (!makeName) {
    return { title: uk.catalog.notFound, robots: { index: false, follow: true } }
  }
  return {
    title: `${SECTION_LABELS[type]} ${makeName}`,
    description: `${uk.catalog.titles[type]} ${makeName}. ${uk.catalog.seoText}`,
    alternates: { canonical: sectionHref(type, make) },
    robots: page > 1 || code ? { index: false, follow: true } : undefined,
  }
}

/** Каталог із зафіксованою маркою — чистий шлях без дублювання марки в query. */
export default async function MakePage({ params, searchParams }: MakePageProps) {
  const { make } = await params
  const filters = { ...parseFilters(await searchParams), make }
  const [result, facets, makeName] = await Promise.all([
    filterProducts(filters),
    getFacets(filters.type),
    findMakeName(make),
  ])
  if (!makeName) notFound()

  return (
    <CatalogView
      title={`${SECTION_LABELS[filters.type]} ${makeName}`}
      crumbs={[
        { label: uk.nav.home, href: '/' },
        { label: SECTION_LABELS[filters.type], href: sectionHref(filters.type) },
        { label: makeName },
      ]}
      filters={filters}
      facets={facets}
      result={result}
      basePath={`/dviguny/${make}`}
    />
  )
}
