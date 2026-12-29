import type { Metadata } from 'next'
import { CartView } from '@/components/cart/cart-view'
import { PageShell } from '@/components/layout/page-shell'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { uk } from '@/i18n/uk'
import { getCheckoutOptions } from '@/lib/api'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: uk.cart.title,
  robots: { index: false, follow: true },
}

export default async function CartPage() {
  const options = await getCheckoutOptions()

  return (
    <PageShell>
      <Container className="py-6 pb-12 md:py-8 md:pb-20">
        <Breadcrumbs items={[{ label: uk.nav.home, href: '/' }, { label: uk.cart.title }]} />
        <h1 className="mt-4 text-[40px] leading-none md:text-h1">{uk.cart.title}</h1>
        <CartView options={options} />
      </Container>
    </PageShell>
  )
}
