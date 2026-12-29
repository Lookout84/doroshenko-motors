import Link from 'next/link'
import { ProductPhoto } from '@/components/media/product-photo'
import { Badge } from '@/components/ui/badge'
import { buttonClass } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/status-badge'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { mileageLabel, productHref, productName, productSubtitle } from '@/lib/data'
import type { Product } from '@/lib/data/types'
import { formatHryvnia } from '@/lib/format'

interface ProductCardProps {
  product: Product
  className?: string
}

/** Картка товару в списках: плейсхолдер фото, бейдж відео, код, ціна, кнопка. */
export function ProductCard({ product, className }: ProductCardProps) {
  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-card border border-line bg-card',
        className
      )}
    >
      <div className="relative flex h-[170px] items-center justify-center bg-placeholder md:h-[180px]">
        <ProductPhoto
          src={product.images[0]}
          alt={productName(product)}
          type={product.type}
          sizes="(min-width: 1280px) 290px, (min-width: 640px) 50vw, 100vw"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          {product.hasVideo ? (
            <Badge variant="ink">{uk.labels.video}</Badge>
          ) : (
            <span aria-hidden="true" />
          )}
          <StatusBadge status={product.status} />
        </div>

        <h3 className="mt-3 text-[26px] leading-none md:text-[28px]">{product.engineCode}</h3>
        <p className="mt-2 text-[14px] text-muted">{productSubtitle(product)}</p>
        <p className="mt-1 text-[14px] text-muted">{mileageLabel(product)}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="font-display text-[20px] font-bold leading-none">
            {formatHryvnia(product.priceUah)}
          </p>
          <Link href={productHref(product)} className={buttonClass('ink', 'sm')}>
            {uk.common.more}
          </Link>
        </div>
      </div>
    </article>
  )
}
