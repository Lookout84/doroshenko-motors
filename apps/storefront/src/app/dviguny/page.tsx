import { PageShell } from '@/components/layout/page-shell'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { uk } from '@/i18n/uk'

export default function CatalogPage() {
  return (
    <PageShell>
      <Container className="py-8">
        <Breadcrumbs items={[{ label: uk.nav.home, href: '/' }, { label: uk.nav.engines }]} />
        <h1 className="mt-4 text-[40px] leading-none md:text-h1">{uk.catalog.title}</h1>
        <p className="mt-4 text-muted">Каталог буде реалізовано в кроці 2.</p>
      </Container>
    </PageShell>
  )
}
