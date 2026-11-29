import { Container } from '@/components/ui/container'
import { Section } from '@/components/ui/section'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { interpolate, daysLabel } from '@/lib/format'

/** «Як проходить заміна»: 4 білі картки з великим номером. */
export function ProcessSection() {
  return (
    <Section className="bg-paper">
      <Container>
        <h2 className="text-[32px] text-ink md:text-h2">{uk.service.stepsTitle}</h2>

        <ol className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
          {uk.service.steps.map((step, index) => (
            <li key={step.title} className="rounded-card border border-line bg-card p-6">
              <p
                aria-hidden="true"
                className="font-display text-[44px] font-bold leading-none text-ink"
              >
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-4 font-sans text-[17px] font-semibold normal-case tracking-normal text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                {interpolate(step.text, { days: daysLabel(site.replacementDays) })}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  )
}
