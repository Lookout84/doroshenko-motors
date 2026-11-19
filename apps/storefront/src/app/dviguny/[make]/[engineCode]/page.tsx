import { PageShell } from '@/components/layout/page-shell'
import { Container } from '@/components/ui/container'
import { getProduct } from '@/lib/data'

/** Тимчасова заглушка кроку 3 — повна картка товару з*явиться далі. */
export default async function ProductPage({
  params,
}: {
  params: Promise<{ make: string; engineCode: string }>
}) {
  const { make, engineCode } = await params
  const product = getProduct(make, engineCode)

  return (
    <PageShell>
      <Container className="py-8">
        <h1 className="text-[36px] leading-none md:text-product-h1">
          {product ? `Двигун ${product.makeName} ${product.engineCode}` : engineCode}
        </h1>
        <p className="mt-4 text-muted">Повна картка позиції буде реалізована в кроці 3.</p>
      </Container>
    </PageShell>
  )
}
