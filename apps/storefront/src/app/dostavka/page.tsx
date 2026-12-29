import type { Metadata } from 'next'
import { TextPage } from '@/components/content/text-page'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { getCheckoutOptions } from '@/lib/api'
import { formatHryvnia, interpolate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: uk.deliveryPage.title,
  description: uk.deliveryPage.lead,
  alternates: { canonical: '/dostavka' },
  robots: site.policiesReady ? undefined : { index: false, follow: true },
}

/** Вартість і спосіб оплати беремо з бекенду, щоб сторінка не розходилася з кошиком. */
export default async function DeliveryPage() {
  const options = await getCheckoutOptions()
  const t = uk.deliveryPage
  const values = {
    city: site.city,
    address: site.address,
    hours: site.workHours,
    minutes: site.reservationMinutes,
    cost: formatHryvnia(options.novaPoshtaUah),
  }

  return (
    <TextPage
      title={t.title}
      lead={t.lead}
      sections={[
        { title: t.pickup.title, items: t.pickup.items.map((item) => interpolate(item, values)) },
        {
          title: t.novaPoshta.title,
          items: t.novaPoshta.items.map((item) => interpolate(item, values)),
        },
        {
          title: t.payment.title,
          items: options.onlinePayment
            ? [t.payment.online, t.payment.manager]
            : [t.payment.manager],
        },
        { title: t.order.title, items: t.order.items.map((item) => interpolate(item, values)) },
      ]}
    />
  )
}
