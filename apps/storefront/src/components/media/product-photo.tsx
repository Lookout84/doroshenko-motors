import Image from 'next/image'
import { photoLabel } from '@/lib/data'
import type { ProductType } from '@/lib/data/types'
import { isOptimizable } from '@/lib/media'

interface ProductPhotoProps {
  src: string | undefined
  alt: string
  type: ProductType
  sizes: string
  /** Перше велике фото сторінки вантажимо одразу. */
  eager?: boolean
}

/** Фото на всю площу батька (relative) або плейсхолдер, доки фото немає. */
export function ProductPhoto({ src, alt, type, sizes, eager = false }: ProductPhotoProps) {
  if (!src) {
    return (
      <span className="px-4 text-center text-[12px] font-medium tracking-[0.1em] text-muted-sold">
        {photoLabel(type)}
      </span>
    )
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={!isOptimizable(src)}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      className="object-cover"
    />
  )
}
