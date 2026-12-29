'use client'

import { useState } from 'react'
import { uk } from '@/i18n/uk'
import type { VideoSource } from '@/lib/media'

/** Відео запуску. YouTube підключаємо лише після кліку, щоб не вантажити його всім. */
export function ProductVideo({ source, title }: { source: VideoSource; title: string }) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <p role="status" className="px-6 text-center text-[15px] text-muted">
        {uk.product.gallery.videoFailed}
      </p>
    )
  }

  if (source.kind === 'file') {
    return (
      <video
        src={source.url}
        controls
        playsInline
        preload="metadata"
        aria-label={title}
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full bg-ink object-contain"
      />
    )
  }

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={title}
      className="absolute inset-0 flex flex-col items-center justify-center gap-3"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink">
        <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
          <path d="M1 1l16 10L1 21z" fill="#ff5a1f" />
        </svg>
      </span>
      <span className="text-[12px] font-semibold tracking-[0.1em] text-ink uppercase">
        {uk.product.gallery.video}
      </span>
    </button>
  )
}
