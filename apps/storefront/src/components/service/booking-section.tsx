import { BookingForm } from '@/components/service/booking-form'
import { Container } from '@/components/ui/container'
import { Section } from '@/components/ui/section'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { formatHryvnia } from '@/lib/format'

/** Секція запису на заміну: опис із попередньою вартістю та форма. */
export function BookingSection() {
  return (
    <Section id="booking" className="border-t border-line bg-card">
      <Container className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-[32px] text-ink md:text-h2">{uk.service.booking.title}</h2>
          <p className="mt-4 max-w-[460px] text-[16px] leading-relaxed text-muted">
            {uk.service.booking.lead}
          </p>

          <div className="mt-8 rounded-card bg-paper p-6">
            <p className="text-[13px] uppercase tracking-[0.14em] text-muted">
              {uk.service.booking.estimateLabel}
            </p>
            <p className="mt-2 text-[20px] leading-snug text-ink">
              <span className="text-muted">{uk.service.packages.laborOnly.pricePrefix} </span>
              <span className="font-display text-[26px] font-bold">
                {formatHryvnia(site.prices.replacementFrom)}
              </span>
              <span className="text-muted"> · {uk.service.booking.estimateNote}</span>
            </p>
          </div>
        </div>

        <BookingForm />
      </Container>
    </Section>
  )
}
