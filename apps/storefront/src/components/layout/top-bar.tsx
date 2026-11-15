import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'

/** Верхня інформаційна смуга — лише на головній, на mobile прихована. */
export function TopBar() {
  return (
    <div className="hidden border-b border-line-dark bg-ink md:block">
      <Container className="flex h-9 items-center justify-between text-[13px] text-muted-dark">
        <p>
          {uk.topBar.hours} · {uk.topBar.warehouse}: {site.city}, {site.address}
        </p>
        <p>
          {uk.topBar.delivery} · {uk.topBar.warranty}
        </p>
      </Container>
    </div>
  )
}
