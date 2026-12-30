import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { PageShell } from '@/components/layout/page-shell'
import { BuyBox } from '@/components/product/buy-box'
import { ProductGallery } from '@/components/product/product-gallery'
import { SimilarProducts } from '@/components/product/similar-products'
import { DonorBlock, SpecTable, type SpecRow } from '@/components/product/spec-table'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { uk } from '@/i18n/uk'
import { getCheckoutOptions } from '@/lib/api'
import {
  donorLabel,
  findProduct,
  fuelLabel,
  gearboxLabel,
  getSimilarProducts,
  mileageLabel,
  mileageValue,
  productHref,
  productName,
  volumeLabel,
} from '@/lib/data'
import type { Product } from '@/lib/data/types'
import { formatHryvnia } from '@/lib/format'
import { SECTION_LABELS, sectionHref } from '@/lib/sections'
import { absoluteUrl } from '@/lib/site'

interface ProductPageProps {
  params: Promise<{ make: string; slug: string }>
}

// Дані позиції читаються з Medusa Store API на кожен запит
export const dynamic = 'force-dynamic'

/** Позиція за адресою; застарілі адреси перенаправляємо на актуальні. */
async function loadProduct({ params }: ProductPageProps): Promise<Product> {
  const { make, slug } = await params
  const result = await findProduct(make, decodeSegment(slug))
  if (!result) notFound()
  if ('product' in result) return result.product
  if (result.permanent) permanentRedirect(result.redirectTo)
  redirect(result.redirectTo)
}

function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export async function generateMetadata(props: ProductPageProps): Promise<Metadata> {
  const product = await loadProduct(props)

  const available = product.status !== 'sold'
  const description = [
    productName(product),
    gearboxLabel(product),
    volumeLabel(product),
    fuelLabel(product),
    mileageLabel(product),
    available ? `Ціна ${formatHryvnia(product.priceUah)}` : uk.status.sold,
  ]
    .filter(Boolean)
    .join('. ')

  return {
    title: productName(product),
    description,
    alternates: { canonical: productHref(product) },
    // Продані позиції лишаємо в індексі (SEO + схожі товари), але позначаємо статус
    other: { 'product:availability': available ? 'in stock' : 'sold out' },
    openGraph: {
      title: productName(product),
      description,
      type: 'website',
      images: product.images.slice(0, 1),
      url: absoluteUrl(productHref(product)),
    },
  }
}

function specRows(product: Product): SpecRow[] {
  const rows: SpecRow[] = [
    { label: uk.product.specs.codes[product.type], value: product.engineCode },
  ]
  const gearbox = gearboxLabel(product)
  if (gearbox) rows.push({ label: uk.product.specs.gearbox, value: gearbox })
  if (product.gearbox) {
    rows.push({ label: uk.product.specs.drive, value: uk.product.drives[product.gearbox.drive] })
  }
  const volume = volumeLabel(product)
  if (volume) rows.push({ label: uk.product.specs.volume, value: volume })
  const fuel = fuelLabel(product)
  if (fuel) rows.push({ label: uk.product.specs.fuel, value: fuel })
  if (product.powerHp) {
    rows.push({ label: uk.product.specs.power, value: `${product.powerHp} к.с.` })
  }
  const mileage = mileageValue(product)
  if (mileage) rows.push({ label: uk.product.specs.mileage, value: mileage })
  if (product.condition) {
    rows.push({ label: uk.product.specs.condition, value: product.condition })
  }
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
        name: SECTION_LABELS[product.type],
        item: absoluteUrl(sectionHref(product.type)),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.makeName,
        item: absoluteUrl(sectionHref(product.type, product.makeSlug)),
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
    name: productName(product),
    sku: product.inventoryNumber,
    ...(product.images.length > 0 ? { image: product.images } : {}),
    brand: { '@type': 'Brand', name: product.makeName },
    description: [
      product.condition,
      gearboxLabel(product),
      volumeLabel(product),
      fuelLabel(product),
    ]
      .filter(Boolean)
      .join('. '),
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

export default async function ProductPage(props: ProductPageProps) {
  const product = await loadProduct(props)

  const sold = product.status === 'sold'
  const [similar, options] = await Promise.all([getSimilarProducts(product), getCheckoutOptions()])
  const crumbs = [
    { label: uk.nav.home, href: '/' },
    { label: SECTION_LABELS[product.type], href: sectionHref(product.type) },
    { label: product.makeName, href: sectionHref(product.type, product.makeSlug) },
    { label: product.engineCode },
  ]

  return (
    <PageShell>
      <ProductJsonLd product={product} />
      <Container className="py-5 md:py-8">
        <Breadcrumbs items={crumbs} />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(380px,1fr)_minmax(360px,480px)] lg:items-start lg:gap-10">
          <ProductGallery
            key={product.id}
            type={product.type}
            images={product.images}
            videoUrl={product.videoUrl}
            sold={sold}
            productName={productName(product)}
          />
          <BuyBox product={product} deliveryUah={options.novaPoshtaUah} />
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
              car={donorLabel(product) || '—'}
              vin={product.donor.vin}
              country={product.donor.country}
              equipment={product.equipment}
            />
          </section>
        </div>

        {product.description && (
          <section className="mt-10">
            <h2 className="text-[28px] leading-none md:text-[32px]">
              {uk.product.descriptionTitle}
            </h2>
            <p className="mt-4 max-w-[760px] whitespace-pre-line break-words text-[15px] leading-relaxed text-ink">
              {product.description}
            </p>
          </section>
        )}

        {!sold && (
          <SimilarProducts
            products={similar}
            title={uk.product.similarTitle[product.type]}
            className="mt-12"
          />
        )}
      </Container>
    </PageShell>
  )
}
