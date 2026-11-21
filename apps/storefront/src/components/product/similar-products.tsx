import Link from 'next/link'
import { uk } from '@/i18n/uk'
import { mileageLabel, photoLabel, productHref } from '@/lib/data'
import type { Product } from '@/lib/data/types'
import { formatHryvnia } from '@/lib/format'

/** Міні-картка схожої позиції: фото 120px, код, пробіг, ціна. */
export function SimilarCard({ product }: { product: Product }) {
  return (
    <Link
      href={productHref(product)}
      className="flex flex-col overflow-hidden rounded-card border border-line bg-card transition-colors hover:border-ink"
    >
      <div className="flex h-[120px] items-center justify-center bg-placeholder">
        <span className="text-[11px] font-medium tracking-[0.1em] text-muted-sold">
          {photoLabel(product.type)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-display text-[20px] font-bold leading-none">{product.engineCode}</p>
        <p className="mt-1.5 text-[13px] text-muted">{mileageLabel(product)}</p>
        <p className="font-display mt-auto pt-3 text-[18px] font-bold leading-none">
          {formatHryvnia(product.priceUah)}
        </p>
      </div>
    </Link>
  )
}

interface SimilarProductsProps {
  products: Product[]
  title?: string
  className?: string
}

export function SimilarProducts({ products, title, className }: SimilarProductsProps) {
  if (products.length === 0) {
    return null
  }

  return (
    <section className={className}>
      <h2 className="text-[28px] leading-none md:text-[32px]">
        {title ?? uk.product.similarTitle}
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <SimilarCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
