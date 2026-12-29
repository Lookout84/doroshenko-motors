import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/layout/page-shell'
import { BuyBox } from '@/components/product/buy-box'
import { ProductGallery } from '@/components/product/product-gallery'
import { SimilarProducts } from '@/components/product/similar-products'
import { DonorBlock, SpecTable, type SpecRow } from '@/components/product/spec-table'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { uk } from '@/i18n/uk'
import {
  fuelLabel,
  getProduct,
  getSimilarProducts,
  mileageLabel,
  mileageValue,
  photoLabel,
  productHref,
  volumeLabel,
} from '@/lib/data'
import type { Product } from '@/lib/data/types'
import { formatHryvnia } from '@/lib/format'
import { absoluteUrl } from '@/lib/site'

interface ProductPageProps {
  params: Promise<{ make: string; engineCode: string }>
}

// Дані позиції читаються з Medusa Store API на кожен запит
export const dynamic = 'force-dynamic'

function productTitle(product: Product): string {
  return `Двигун ${product.makeName} ${product.engineCode}`
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { make, engineCode } = await params
  const product = await getProduct(make, engineCode)

  if (!product) {
    return { title: uk.product.notFound, robots: { index: false, follow: true } }
  }

  const available = product.status !== 'sold'
  const description = [
    `${productTitle(product)} — ${volumeLabel(product) ?? ''}`,
    fuelLabel(product),
    mileageLabel(product),
    available ? `Ціна ${formatHryvnia(product.priceUah)}` : uk.status.sold,
  ]
    .filter(Boolean)
    .join('. ')

  return {
    title: productTitle(product),
    description,
    alternates: { canonical: productHref(product) },
    // Продані позиції лишаємо в індексі (SEO + схожі товари), але позначаємо статус
    other: { 'product:availability': available ? 'in stock' : 'sold out' },
    openGraph: {
      title: productTitle(product),
      description,
      type: 'website',
      url: absoluteUrl(productHref(product)),
    },
  }
}

function specRows(product: Product): SpecRow[] {
  const rows: SpecRow[] = [{ label: uk.product.specs.code, value: product.engineCode }]
  const volume = volumeLabel(product)
  if (volume) rows.push({ label: uk.product.specs.volume, value: volume })
  const fuel = fuelLabel(product)
  if (fuel) rows.push({ label: uk.product.specs.fuel, value: fuel })
  if (product.powerHp) {
    rows.push({ label: uk.product.specs.power, value: `${product.powerHp} к.с.` })
  }
  rows.push({ label: uk.product.specs.mileage, value: mileageValue(product) })
  rows.push({ label: uk.product.specs.condition, value: product.condition })
  return rows
}

/** JSON-LD: Product + Offer + BreadcrumbList. */
function ProductJsonLd({ product }: { product: Product }) {
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: uk.nav.home, item: absoluteUrl('/') },
      {
        '@type': 'ListItem',
        position: 2,
        name: uk.nav.engines,
        item: absoluteUrl('/dviguny'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.makeName,
        item: absoluteUrl(`/dviguny/${product.makeSlug}`),
      },
      { '@type': 'ListItem', position: 4, name: product.engineCode },
    ],
  }

  const availability =
    product.status === 'sold'
      ? 'https://schema.org/SoldOut'
      : product.status === 'reserved'
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/InStock'

  const offer = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productTitle(product),
    sku: product.inventoryNumber,
    brand: { '@type': 'Brand', name: product.makeName },
    description:
      `${product.condition}. ${volumeLabel(product) ?? ''} ${fuelLabel(product) ?? ''}`.trim(),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'UAH',
      price: product.priceUah,
      availability,
      url: absoluteUrl(productHref(product)),
      itemCondition: 'https://schema.org/UsedCondition',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offer) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
    </>
  )
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { make, engineCode } = await params
  const product = await getProduct(make, engineCode)
  if (!product) {
    notFound()
  }

  const sold = product.status === 'sold'
  const similar = await getSimilarProducts(product)
  const crumbs = [
    { label: uk.nav.home, href: '/' },
    { label: uk.nav.engines, href: '/dviguny' },
    { label: product.makeName, href: `/dviguny/${product.makeSlug}` },
    { label: product.engineCode },
  ]

  return (
    <PageShell>
      <ProductJsonLd product={product} />
      <Container className="py-5 md:py-8">
        <Breadcrumbs items={crumbs} />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(380px,1fr)_minmax(360px,480px)] lg:items-start lg:gap-10">
          <ProductGallery
            photoLabel={photoLabel(product.type)}
            hasVideo={product.hasVideo}
            sold={sold}
            productName={productTitle(product)}
          />
          <BuyBox product={product} />
        </div>

        {sold && (
          <SimilarProducts products={similar} title={uk.sold.similarTitle} className="mt-10" />
        )}

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="text-[28px] leading-none md:text-[32px]">{uk.product.specsTitle}</h2>
            <SpecTable rows={specRows(product)} />
          </section>

          <section>
            <h2 className="text-[28px] leading-none md:text-[32px]">{uk.product.donorTitle}</h2>
            <DonorBlock
              car={`${product.donor.make} ${product.donor.model}, ${product.donor.year}`}
              vin={product.donor.vin}
              country={product.donor.country}
              equipment={product.equipment}
            />
          </section>
        </div>

        {!sold && <SimilarProducts products={similar} className="mt-12" />}
      </Container>
    </PageShell>
  )
}
