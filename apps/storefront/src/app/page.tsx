import { Hero } from '@/components/home/hero'
import { PageShell } from '@/components/layout/page-shell'

export default function HomePage() {
  return (
    <PageShell variant="home">
      <Hero />
    </PageShell>
  )
}
