'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { uk } from '@/i18n/uk'
import { isExpired, removeFromCart, reserveToCart, type CartItem } from '@/lib/cart'
import { formatHryvnia, interpolate } from '@/lib/format'

function CartRow({ item, now }: { item: CartItem; now: number }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const expired = isExpired(item, now)

  async function renew() {
    setPending(true)
    setError(null)
    const result = await reserveToCart(item)
    if (result === 'taken') setError(uk.cart.errors.taken)
    if (result === 'error') setError(uk.cart.errors.reserve)
    setPending(false)
  }

  return (
    <li className="border-b border-line p-4 last:border-b-0 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <Link href={item.href} className="text-[16px] font-semibold text-ink hover:underline">
          {item.title}
        </Link>
        <p className="font-display text-[22px] leading-none font-bold whitespace-nowrap">
          {formatHryvnia(item.priceUah)}
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className={expired ? 'text-[14px] text-danger' : 'text-[14px] text-muted'}>
          {expired
            ? uk.cart.expired
            : interpolate(uk.cart.reservedUntil, {
                time: new Date(item.reservedUntil).toLocaleTimeString('uk-UA', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              })}
        </p>
        <button
          type="button"
          onClick={() => removeFromCart(item)}
          aria-label={`${uk.cart.remove}: ${item.title}`}
          className="min-h-11 text-[14px] text-muted underline underline-offset-4 hover:text-ink"
        >
          {uk.cart.remove}
        </button>
      </div>

      {expired && (
        <Button variant="outline" className="mt-1" disabled={pending} onClick={renew}>
          {uk.cart.renew}
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-[14px] text-danger">
          {error}
        </p>
      )}
    </li>
  )
}

export function CartItems({ items, now }: { items: CartItem[]; now: number }) {
  return (
    <ul className="rounded-panel border border-line bg-card">
      {items.map((item) => (
        <CartRow key={item.handle} item={item} now={now} />
      ))}
    </ul>
  )
}
