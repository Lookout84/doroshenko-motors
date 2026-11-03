import Link from 'next/link'
import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { getDictionary } from '@/i18n/dictionaries'
import { getCatalog, type CatalogType } from '@/lib/api'
import { formatPriceUah } from '@/lib/format'

type FilterKey = 'all' | 'engine' | 'gearbox' | 'part'

const FILTERS: Array<{ key: FilterKey; type: CatalogType | null }> = [
  { key: 'all', type: null },
  { key: 'engine', type: 'engine' },
  { key: 'gearbox', type: 'gearbox' },
  { key: 'part', type: 'part' },
]

const STATUS_BADGE: Record<string, string> = {
  available: 'bg-emerald-100 text-emerald-800',
  reserved: 'bg-amber-100 text-amber-800',
  sold: 'bg-zinc-200 text-zinc-600',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  const dict = getDictionary(locale)
  return {
    title: dict.seo.catalogTitle,
    description: dict.seo.catalogDescription,
    alternates: { canonical: `/${locale}/catalog` },
  }
}

export default async function CatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ type?: string }>
}) {
  const { locale } = await params
  const { type } = await searchParams
  const dict = getDictionary(locale)

  const activeType: CatalogType | null =
    type === 'engine' || type === 'gearbox' || type === 'part' ? type : null

  const items = await getCatalog(activeType ?? undefined)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">{dict.catalog.title}</h1>

      <nav className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const isActive = filter.type === activeType
          return (
            <Link
              key={filter.key}
              href={filter.type ? `/${locale}/catalog?type=${filter.type}` : `/${locale}/catalog`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                isActive ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {dict.catalog.filter[filter.key]}
            </Link>
          )
        })}
      </nav>

      {items.length === 0 ? (
        <p className="mt-8 text-zinc-500">{dict.catalog.empty}</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/${locale}/catalog/${item.handle}`}
              className="flex flex-col rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                  {dict.catalog.filter[item.type]}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    STATUS_BADGE[item.status] ?? 'bg-zinc-100 text-zinc-700'
                  }`}
                >
                  {dict.stockStatus[item.status]}
                </span>
              </div>
              <h2 className="mt-3 font-semibold">{item.title}</h2>
              {item.spec && <p className="mt-1 text-sm text-zinc-500">{item.spec}</p>}
              <p className="mt-auto pt-3 text-lg font-semibold">{formatPriceUah(item.price_uah)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
