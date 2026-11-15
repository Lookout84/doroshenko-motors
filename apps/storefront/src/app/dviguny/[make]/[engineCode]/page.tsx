import { PageShell } from '@/components/layout/page-shell'
import { Container } from '@/components/ui/container'

export default async function ProductPage({
  params,
}: {
  params: Promise<{ make: string; engineCode: string }>
}) {
  const { make, engineCode } = await params

  return (
    <PageShell>
      <Container className="py-8">
        <h1 className="text-[36px] leading-none md:text-product-h1">
          {make} {engineCode}
        </h1>
        <p className="mt-4 text-muted">Картка товару буде реалізована в кроці 3.</p>
      </Container>
    </PageShell>
  )
}
