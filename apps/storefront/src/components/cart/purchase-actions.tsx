'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button, ButtonLink } from '@/components/ui/button'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { reserveToCart, useCart, useHydrated, type CartProduct } from '@/lib/cart'

interface PurchaseActionsProps {
  product: CartProduct
  reserved: boolean
  /** Заміну в сервісі пропонуємо лише для двигунів. */
  withInstall: boolean
}

/** Кнопки покупки: резерв із додаванням у кошик або одразу з переходом до оформлення. */
export function PurchaseActions({ product, reserved, withInstall }: PurchaseActionsProps) {
  const router = useRouter()
  const hydrated = useHydrated()
  const inCart = useCart().some((item) => item.handle === product.handle)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [taken, setTaken] = useState(false)

  async function add(checkout: boolean) {
    setPending(true)
    setError(null)
    const result = await reserveToCart(product)
    setPending(false)
    if (result === 'ok') {
      if (checkout) router.push('/koshyk')
    } else if (result === 'taken') {
      setTaken(true)
    } else {
      setError(uk.cart.errors.reserve)
    }
  }

  const install = withInstall && (
    <ButtonLink href="/zamina-dviguna#booking" variant="ink" size="lg" className="flex-1">
      {uk.product.orderWithInstall}
    </ButtonLink>
  )

  if (inCart) {
    return (
      <>
        <ButtonLink href="/koshyk" variant="accent" size="lg" className="mt-5 w-full">
          {uk.cart.goToCheckout}
        </ButtonLink>
        <p role="status" className="mt-3 text-[14px] text-success">
          {uk.cart.inCart}
        </p>
        {install && <div className="mt-3 flex">{install}</div>}
      </>
    )
  }

  if (reserved || taken) {
    return (
      <div role="status" className="mt-5 rounded-card bg-paper p-4 text-[15px] leading-relaxed">
        {uk.cart.reservedNotice}{' '}
        <a href={site.phoneHref} className="font-semibold whitespace-nowrap hover:underline">
          {site.phoneLabel}
        </a>
      </div>
    )
  }

  const disabled = pending || !hydrated
  return (
    <>
      <Button
        variant="accent"
        size="lg"
        className="mt-5 w-full"
        disabled={disabled}
        onClick={() => add(false)}
      >
        {uk.product.addToCart}
      </Button>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Button
          variant="outline"
          size="lg"
          className="flex-1"
          disabled={disabled}
          onClick={() => add(true)}
        >
          {uk.product.buyOneClick}
        </Button>
        {install}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[14px] text-danger">
          {error}
        </p>
      )}
    </>
  )
}
