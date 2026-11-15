import { PageShell } from '@/components/layout/page-shell'
import { Container } from '@/components/ui/container'

export default async function MakePage({ params }: { params: Promise<{ make: string }> }) {
  const { make } = await params

  return (
    <PageShell>
      <Container className="py-8">
        <h1 className="text-[40px] leading-none md:text-h1">{make}</h1>
        <p className="mt-4 text-muted">Сторінка марки буде реалізована в кроці 2.</p>
      </Container>
    </PageShell>
  )
}
