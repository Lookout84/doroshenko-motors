import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/layout/page-shell'
import { OrderRefresher } from '@/components/order/order-refresher'
import { Button, ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { getOrder, type OrderDto } from '@/lib/api'
import { formatPriceUah, interpolate } from '@/lib/format'
import { LIQPAY_CHECKOUT_URL } from '@/lib/liqpay'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: uk.order.metaTitle,
  robots: { index: false, follow: false },
}

type OrderView = keyof typeof uk.order.states

/** Стан сторінки за статусами замовлення й оплати. */
function orderView(order: OrderDto): OrderView {
  if (order.payment_status === 'refunded') return 'refunded'
  if (order.status === 'cancelled') return 'cancelled'
  if (order.status === 'attention') return 'attention'
  if (order.payment_status === 'paid') return 'paid'
  if (order.status === 'confirmed') return 'confirmed'
  if (order.payment_method === 'manager') return 'accepted'
  return order.payment_status === 'failed' ? 'failed' : 'pending'
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await getOrder(id)
  if (!result) notFound()

  const { order, payment } = result
  const view = orderView(order)
  const state = uk.order.states[view]

  return (
    <PageShell>
      <Container className="py-10 md:py-16">
        {(view === 'pending' || view === 'failed') && <OrderRefresher />}

        <div className="mx-auto max-w-[640px] rounded-panel border border-line bg-card p-5 md:p-8">
          <p className="text-[13px] text-muted">
            {interpolate(uk.order.number, { number: order.id.slice(-8) })}
          </p>
          <h1 className="mt-2 text-[36px] leading-none md:text-h2">{state.title}</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">{state.text}</p>

          {payment && (
            <form method="post" action={LIQPAY_CHECKOUT_URL} className="mt-5">
              <input type="hidden" name="data" value={payment.data} />
              <input type="hidden" name="signature" value={payment.signature} />
              <Button type="submit" variant="accent" size="lg" className="w-full">
                {uk.order.pay}
              </Button>
            </form>
          )}

          <ul className="mt-6 space-y-2 border-t border-line pt-5 text-[15px]">
            {order.items.map((item) => (
              <li key={item.handle} className="flex justify-between gap-4">
                <span>{item.title}</span>
                <span className="whitespace-nowrap">{formatPriceUah(item.price_uah)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-4 text-muted">
              <span>
                {order.delivery_method === 'pickup' ? uk.checkout.pickup : uk.checkout.novaPoshta}
              </span>
              <span className="whitespace-nowrap">
                {order.delivery_cost_uah > 0
                  ? formatPriceUah(order.delivery_cost_uah)
                  : uk.checkout.free}
              </span>
            </li>
            <li className="flex items-baseline justify-between gap-4 pt-2 font-semibold">
              <span>{uk.checkout.total}</span>
              <span className="font-display text-[26px] leading-none font-bold whitespace-nowrap">
                {formatPriceUah(order.total_uah)}
              </span>
            </li>
          </ul>

          <p className="mt-6 text-[14px] text-muted">
            {uk.order.questions}{' '}
            <a href={site.phoneHref} className="font-semibold text-ink hover:underline">
              {site.phoneLabel}
            </a>
          </p>
          <ButtonLink href="/dviguny" variant="outline" size="lg" className="mt-5 w-full">
            {uk.cart.toCatalog}
          </ButtonLink>
        </div>
      </Container>
    </PageShell>
  )
}
