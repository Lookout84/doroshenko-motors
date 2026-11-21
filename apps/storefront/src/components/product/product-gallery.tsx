'use client'

import { useState } from 'react'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'

interface ProductGalleryProps {
  photoLabel: string
  hasVideo: boolean
  sold: boolean
  productName: string
}

type Slide = { id: string; label: string; video?: boolean }

/** Галерея позиції: великий плейсхолдер + мініатюри, перша — відео запуску. */
export function ProductGallery({ photoLabel, hasVideo, sold, productName }: ProductGalleryProps) {
  const slides: Slide[] = [
    ...(hasVideo ? [{ id: 'video', label: uk.product.gallery.video, video: true }] : []),
    { id: 'photo-2', label: uk.product.gallery.photo.replace('{index}', '2') },
    { id: 'photo-3', label: uk.product.gallery.photo.replace('{index}', '3') },
    { id: 'photo-4', label: uk.product.gallery.photo.replace('{index}', '4') },
    { id: 'donor', label: uk.product.gallery.donor },
  ]

  const [active, setActive] = useState<string>(slides[0]?.id ?? 'photo-2')
  const activeSlide = slides.find((slide) => slide.id === active) ?? slides[0]

  return (
    <div>
      <div className="relative flex h-[260px] items-center justify-center rounded-panel bg-placeholder md:h-[440px]">
        {sold && (
          <span className="absolute top-4 left-4 rounded-[3px] bg-danger px-3 py-1.5 text-[12px] font-semibold tracking-[0.1em] text-white">
            {uk.sold.badgeUpper}
          </span>
        )}

        <div className="flex flex-col items-center gap-3 px-4 text-center">
          {activeSlide?.video ? (
            <>
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink">
                <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
                  <path d="M1 1l16 10L1 21z" fill="#ff5a1f" />
                </svg>
              </span>
              <span className="text-[12px] font-semibold tracking-[0.1em] text-ink">
                {uk.product.gallery.video.toUpperCase()}
              </span>
            </>
          ) : (
            <span className="text-[12px] font-medium tracking-[0.1em] text-muted-sold">
              {photoLabel}
            </span>
          )}
          <span className="sr-only">{productName}</span>
        </div>
      </div>

      <ul className="mt-3 flex gap-2 overflow-x-auto md:mt-4">
        {slides.map((slide) => {
          const isActive = slide.id === active
          return (
            <li key={slide.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(slide.id)}
                aria-pressed={isActive}
                className={cn(
                  'flex h-14 w-[64px] flex-col items-center justify-center gap-1 rounded-btn border text-[11px] font-semibold md:h-[84px] md:w-[92px] md:text-[12px]',
                  slide.video
                    ? 'border-ink bg-ink text-white'
                    : isActive
                      ? 'border-ink bg-placeholder text-ink'
                      : 'border-line bg-placeholder text-muted'
                )}
              >
                {slide.video && (
                  <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                    <path d="M1 1l8 5-8 5z" fill="#ff5a1f" />
                  </svg>
                )}
                <span className="px-1 text-center leading-tight">{slide.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
