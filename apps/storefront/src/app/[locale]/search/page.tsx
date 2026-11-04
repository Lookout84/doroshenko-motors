import Link from 'next/link'
import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { getDictionary } from '@/i18n/dictionaries'
import { searchCatalog, type CatalogType } from '@/lib/api'
import { formatPriceUah } from '@/lib/format'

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
  return { title: dict.search.title, robots: { index: false, follow: true } }
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ q?: string; type?: string }>
}) {
  const { locale } = await params
  const { q, type } = await searchParams
  const dict = getDictionary(locale)

  const query = q?.trim() ?? ''
  const activeType: CatalogType | null =
    type === 'engine' || type === 'gearbox' || type === 'part' ? type : null

  const items = query ? await searchCatalog(query, activeType ?? undefined) : []

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">{dict.search.title}</h1>

      <form action={`/${locale}/search`} className="mt-4 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={dict.search.placeholder}
          className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-brand px-6 py-2 text-sm font-semibold text-white"
        >
          {dict.search.submit}
        </button>
      </form>

      {query && (
        <p className="mt-4 text-sm text-zinc-500">
          {dict.search.results.replace('{count}', String(items.length))}
        </p>
      )}

      {items.length === 0 ? (
        query && <p className="mt-6 text-zinc-500">{dict.search.empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-100 border-y border-zinc-100">
          {items.map((item) => (
            <li key={item.handle}>
              <Link
                href={`/${locale}/catalog/${item.handle}`}
                className="flex items-center justify-between gap-4 py-3 hover:bg-zinc-50"
              >
                <div>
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
                  <p className="mt-1 font-medium">{item.title}</p>
                  {item.spec && <p className="text-sm text-zinc-500">{item.spec}</p>}
                </div>
                <p className="shrink-0 font-semibold">{formatPriceUah(item.price_uah)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
