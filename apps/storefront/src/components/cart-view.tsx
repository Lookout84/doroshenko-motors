'use client'

import Link from 'next/link'
import type { Locale } from '@doroshenko-motors/shared'
import { CheckoutForm } from '@/components/checkout-form'
import type { Dictionary } from '@/i18n/dictionaries'
import { useCart } from '@/lib/cart-context'
import { formatPriceUah } from '@/lib/format'

interface CartViewProps {
  locale: Locale
  dict: Dictionary
}

export function CartView({ locale, dict }: CartViewProps) {
  const { items, removeItem, totalUah } = useCart()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-medium">{dict.cart.empty}</p>
        <Link
          href={`/${locale}/catalog`}
          className="mt-4 inline-block text-sm text-zinc-500 hover:text-zinc-900"
        >
          {dict.cart.toCatalog}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">{dict.cart.title}</h1>

      <ul className="mt-6 divide-y divide-zinc-100 border-y border-zinc-100">
        {items.map((item) => (
          <li key={item.handle} className="flex items-center justify-between gap-4 py-3">
            <div>
              <Link
                href={`/${locale}/catalog/${item.handle}`}
                className="font-medium hover:underline"
              >
                {item.title}
              </Link>
              <p className="text-sm text-zinc-500">{formatPriceUah(item.price_uah)}</p>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.handle)}
              className="text-sm text-zinc-400 hover:text-red-600"
            >
              {dict.cart.remove}
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-right text-lg font-semibold">
        {dict.cart.total}: {formatPriceUah(totalUah)}
      </p>

      <CheckoutForm dict={dict} />
    </div>
  )
}
