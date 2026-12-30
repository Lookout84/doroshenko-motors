'use client'

import { useState } from 'react'
import { ProductPhoto } from '@/components/media/product-photo'
import { ProductVideo } from '@/components/media/product-video'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import type { ProductType } from '@/lib/data/types'
import { interpolate } from '@/lib/format'
import { parseVideo } from '@/lib/media'

interface ProductGalleryProps {
  type: ProductType
  images: string[]
  videoUrl: string | null
  sold: boolean
  productName: string
}

/** Галерея позиції: відео запуску (якщо є) та фото з адмінки. */
export function ProductGallery({ type, images, videoUrl, sold, productName }: ProductGalleryProps) {
  const video = parseVideo(videoUrl)
  const slides = [
    ...(video ? [{ id: 'video', video, src: undefined }] : []),
    ...images.map((src) => ({ id: src, video: null, src })),
  ]
  const [activeId, setActiveId] = useState(slides[0]?.id)
  const active = slides.find((slide) => slide.id === activeId) ?? slides[0]
  const photoIndex = active?.src ? images.indexOf(active.src) + 1 : 1

  return (
    <div className="min-w-0">
      <div className="relative flex h-[260px] items-center justify-center overflow-hidden rounded-panel bg-placeholder md:h-[440px]">
        {active?.video ? (
          <ProductVideo
            source={active.video}
            title={interpolate(uk.product.gallery.videoTitle, { name: productName })}
          />
        ) : (
          <ProductPhoto
            src={active?.src}
            alt={interpolate(uk.product.gallery.photoAlt, { name: productName, index: photoIndex })}
            type={type}
            sizes="(min-width: 1024px) 656px, 100vw"
            eager
          />
        )}
        {sold && (
          <span className="pointer-events-none absolute top-4 left-4 rounded-[3px] bg-danger px-3 py-1.5 text-[12px] font-semibold tracking-[0.1em] text-white">
            {uk.sold.badgeUpper}
          </span>
        )}
      </div>

      {slides.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto md:mt-4">
          {slides.map((slide) => {
            const isActive = slide.id === active?.id
            return (
              <li key={slide.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveId(slide.id)}
                  aria-pressed={isActive}
                  aria-label={
                    slide.src
                      ? interpolate(uk.product.gallery.photo, {
                          index: images.indexOf(slide.src) + 1,
                        })
                      : uk.product.gallery.video
                  }
                  className={cn(
                    'relative flex h-14 w-[64px] flex-col items-center justify-center gap-1 overflow-hidden rounded-btn border-2 text-[11px] font-semibold md:h-[84px] md:w-[92px] md:text-[12px]',
                    slide.video ? 'bg-ink text-white' : 'bg-placeholder',
                    isActive ? 'border-accent' : 'border-line'
                  )}
                >
                  {slide.src ? (
                    <ProductPhoto src={slide.src} alt="" type={type} sizes="92px" />
                  ) : (
                    <>
                      <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                        <path d="M1 1l8 5-8 5z" fill="#ff5a1f" />
                      </svg>
                      {uk.product.gallery.video}
                    </>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
