import { PageShell } from '@/components/layout/page-shell'
import { Container } from '@/components/ui/container'
import { uk } from '@/i18n/uk'

export default function ReplacementPage() {
  return (
    <PageShell>
      <Container className="py-8">
        <h1 className="text-[44px] leading-none md:text-hero">{uk.service.title}</h1>
        <p className="mt-4 text-muted">Сторінку заміни двигуна буде реалізовано в кроці 5.</p>
      </Container>
    </PageShell>
  )
}
