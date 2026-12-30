'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CartItems } from '@/components/cart/cart-items'
import { CheckoutForm, type PlacedOrder } from '@/components/cart/checkout-form'
import { ButtonLink } from '@/components/ui/button'
import { uk } from '@/i18n/uk'
import type { CheckoutOptions } from '@/lib/api'
import { clearCart, isExpired, useCart, useHydrated, useNow } from '@/lib/cart'
import { redirectToLiqPay } from '@/lib/liqpay'

/** Кошик і оформлення на одній сторінці. */
export function CartView({ options }: { options: CheckoutOptions }) {
  const router = useRouter()
  const hydrated = useHydrated()
  const items = useCart()
  const now = useNow()
  const [redirecting, setRedirecting] = useState(false)

  function handlePlaced({ id, payment }: PlacedOrder) {
    setRedirecting(true)
    clearCart()
    if (payment) redirectToLiqPay(payment)
    else router.push(`/zamovlennya/${id}`)
  }

  if (!hydrated) return <p className="mt-8 text-muted">{uk.cart.loading}</p>
  if (redirecting) {
    return (
      <p role="status" className="mt-8 text-muted">
        {uk.cart.redirecting}
      </p>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mt-8">
        <p className="text-[16px] text-muted">{uk.cart.empty}</p>
        <ButtonLink href="/dviguny" variant="accent" size="lg" className="mt-5">
          {uk.cart.toCatalog}
        </ButtonLink>
      </div>
    )
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-10">
      <CartItems items={items} now={now} />
      <CheckoutForm
        items={items}
        options={options}
        blocked={items.some((item) => isExpired(item, now))}
        onPlaced={handlePlaced}
      />
    </div>
  )
}
