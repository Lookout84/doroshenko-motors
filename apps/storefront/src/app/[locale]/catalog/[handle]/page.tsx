import Link from 'next/link'
import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { AddToCartButton } from '@/components/add-to-cart-button'
import type { Dictionary } from '@/i18n/dictionaries'
import { getDictionary } from '@/i18n/dictionaries'
import {
  getCatalog,
  getCatalogItem,
  type CatalogDetail,
  type StockDetail,
  type StockStatus,
} from '@/lib/api'
import { formatPriceUah } from '@/lib/format'

const STATUS_BADGE: Record<string, string> = {
  available: 'bg-emerald-100 text-emerald-800',
  reserved: 'bg-amber-100 text-amber-800',
  sold: 'bg-zinc-200 text-zinc-600',
}

function donorLabel(stock: StockDetail): string | null {
  if (!stock.donor_make) {
    return null
  }
  const parts = [
    stock.donor_make,
    stock.donor_model,
    stock.donor_year ? String(stock.donor_year) : null,
  ]
  return parts.filter(Boolean).join(' ')
}

function buildDescription(item: CatalogDetail, dict: Dictionary): string {
  const stock = item.stock
  const parts: string[] = [dict.catalog.filter[stock.type]]
  if (stock.engine_code) parts.push(stock.engine_code)
  if (stock.gearbox_code) parts.push(stock.gearbox_code)
  if (stock.category) parts.push(stock.category)
  if (stock.condition) parts.push(stock.condition)
  const donor = donorLabel(stock)
  if (donor) parts.push(`${dict.detail.donor}: ${donor}`)
  parts.push(dict.stockStatus[stock.status])
  return parts.join(' • ')
}

function availabilityUrl(status: StockStatus): string {
  if (status === 'available') return 'https://schema.org/InStock'
  if (status === 'sold') return 'https://schema.org/SoldOut'
  return 'https://schema.org/LimitedAvailability'
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; handle: string }>
}): Promise<Metadata> {
  const { locale, handle } = await params
  const dict = getDictionary(locale)
  const item = await getCatalogItem(handle)
  if (!item) {
    return { title: dict.detail.notFound, robots: { index: false, follow: true } }
  }

  const typeLabel = dict.catalog.filter[item.stock.type]
  const title = `${item.title} — ${typeLabel}`
  const description = buildDescription(item, dict)

  return {
    title,
    description,
    alternates: { canonical: `/${locale}/catalog/${handle}` },
    openGraph: {
      title,
      description,
      type: 'website',
      ...(item.thumbnail ? { images: [{ url: item.thumbnail }] } : {}),
    },
  }
}

export default async function CatalogItemPage({
  params,
}: {
  params: Promise<{ locale: Locale; handle: string }>
}) {
  const { locale, handle } = await params
  const dict = getDictionary(locale)
  const item = await getCatalogItem(handle)

  if (!item) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-lg font-medium">{dict.detail.notFound}</p>
        <Link
          href={`/${locale}/catalog`}
          className="mt-4 inline-block text-sm text-zinc-500 hover:text-zinc-900"
        >
          {dict.detail.back}
        </Link>
      </div>
    )
  }

  const stock = item.stock
  const donor = donorLabel(stock)
  const description = buildDescription(item, dict)

  const similar = (await getCatalog(stock.type))
    .filter((entry) => entry.handle !== handle)
    .sort((a, b) => {
      const aAvailable = a.status === 'available' ? 0 : 1
      const bAvailable = b.status === 'available' ? 0 : 1
      return aAvailable - bAvailable
    })
    .slice(0, 4)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.title,
    sku: stock.inventory_number,
    description: item.description ?? description,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'UAH',
      ...(item.price_uah !== null ? { price: (item.price_uah / 100).toFixed(2) } : {}),
      availability: availabilityUrl(stock.status),
    },
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link href={`/${locale}/catalog`} className="text-sm text-zinc-500 hover:text-zinc-900">
        {dict.detail.back}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
          {dict.catalog.filter[stock.type]}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            STATUS_BADGE[stock.status] ?? 'bg-zinc-100 text-zinc-700'
          }`}
        >
          {dict.stockStatus[stock.status]}
        </span>
      </div>

      <h1 className="mt-3 text-3xl font-bold">{item.title}</h1>
      <p className="mt-4 text-2xl font-semibold">{formatPriceUah(item.price_uah)}</p>

      <AddToCartButton
        handle={handle}
        title={item.title}
        priceUah={item.price_uah}
        status={stock.status}
        dict={dict}
      />

      <dl className="mt-6 divide-y divide-zinc-100 border-y border-zinc-100">
        <Row label={dict.detail.inventoryNumber} value={stock.inventory_number} />

        {stock.type === 'engine' && (
          <>
            {stock.engine_code && <Row label={dict.detail.engineCode} value={stock.engine_code} />}
            {stock.volume_cc && (
              <Row label={dict.detail.volume} value={`${(stock.volume_cc / 1000).toFixed(1)} л`} />
            )}
            {stock.fuel && (
              <Row
                label={dict.detail.fuel}
                value={dict.detail.fuelValues[stock.fuel] ?? stock.fuel}
              />
            )}
            {stock.power_hp && <Row label={dict.detail.power} value={`${stock.power_hp} к.с.`} />}
          </>
        )}

        {stock.type === 'gearbox' && (
          <>
            {stock.gearbox_type && (
              <Row
                label={dict.detail.gearboxType}
                value={dict.detail.gearboxValues[stock.gearbox_type] ?? stock.gearbox_type}
              />
            )}
            {stock.gearbox_code && (
              <Row label={dict.detail.gearboxCode} value={stock.gearbox_code} />
            )}
            {stock.gears_count && (
              <Row label={dict.detail.gears} value={String(stock.gears_count)} />
            )}
            {stock.drive_type && (
              <Row
                label={dict.detail.drive}
                value={dict.detail.driveValues[stock.drive_type] ?? stock.drive_type}
              />
            )}
          </>
        )}

        {stock.type === 'part' && (
          <>
            {stock.category && <Row label={dict.detail.category} value={stock.category} />}
            {stock.oem_numbers && stock.oem_numbers.length > 0 && (
              <Row label={dict.detail.oem} value={stock.oem_numbers.join(', ')} />
            )}
          </>
        )}

        {stock.condition && <Row label={dict.detail.condition} value={stock.condition} />}
        {stock.mileage_km && (
          <Row
            label={dict.detail.mileage}
            value={`${stock.mileage_km.toLocaleString('uk-UA')} км`}
          />
        )}
        {stock.warranty_months && (
          <Row label={dict.detail.warranty} value={`${stock.warranty_months} міс.`} />
        )}
        {donor && <Row label={dict.detail.donor} value={donor} />}
      </dl>

      {stock.video_url && (
        <a
          href={stock.video_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-sm font-medium text-brand underline"
        >
          {dict.detail.video}
        </a>
      )}

      {item.compatibility.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">{dict.detail.compatibility}</h2>
          <ul className="mt-2 divide-y divide-zinc-100">
            {item.compatibility.map((entry) => (
              <li
                key={`${entry.make}-${entry.model}-${entry.generation}-${entry.modification}`}
                className="py-2 text-sm"
              >
                <span className="font-medium">
                  {entry.make} {entry.model} {entry.generation}
                </span>
                {entry.generation_years && (
                  <span className="text-zinc-500"> ({entry.generation_years})</span>
                )}
                {' — '}
                <span>{entry.modification}</span>
                {entry.engine_code && <span className="text-zinc-500"> [{entry.engine_code}]</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">{dict.detail.similar}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {similar.map((entry) => (
              <Link
                key={entry.id}
                href={`/${locale}/catalog/${entry.handle}`}
                className="rounded-lg border border-zinc-200 p-4 transition hover:border-zinc-300"
              >
                <p className="text-xs text-zinc-500">{dict.catalog.filter[entry.type]}</p>
                <p className="mt-1 font-medium">{entry.title}</p>
                <p className="mt-1 text-sm text-zinc-600">{formatPriceUah(entry.price_uah)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
