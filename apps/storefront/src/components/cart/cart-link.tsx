'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { uk } from '@/i18n/uk'
import { useCart } from '@/lib/cart'
import { interpolate } from '@/lib/format'

/** Кошик у шапці. Порожній кошик не показуємо, натомість лишається fallback. */
export function CartLink({ fallback = null }: { fallback?: ReactNode }) {
  const count = useCart().length
  if (count === 0) return fallback

  return (
    <Link
      href="/koshyk"
      aria-label={interpolate(uk.cart.linkLabel, { count })}
      className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-[#3a3f45] text-white"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1.5 2.5h2.6l2 10h9.4l2-7H5" />
        <circle cx="7.5" cy="16.5" r="1.2" />
        <circle cx="14" cy="16.5" r="1.2" />
      </svg>
      <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[12px] font-semibold text-ink">
        {count}
      </span>
    </Link>
  )
}
