import { Accordion } from '@/components/ui/accordion'
import { Container } from '@/components/ui/container'
import { Section } from '@/components/ui/section'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { daysLabel, interpolate } from '@/lib/format'

/** FAQ сторінки заміни двигуна на нативних <details>. */
export function FaqSection() {
  const items = uk.service.faq.map((item) => ({
    question: item.question,
    answer: interpolate(item.answer, { days: daysLabel(site.replacementDays) }),
  }))

  return (
    <Section className="bg-paper">
      <Container>
        <h2 className="text-[32px] text-ink md:text-h2">{uk.service.faqTitle}</h2>
        <div className="mt-8 max-w-[880px]">
          <Accordion items={items} />
        </div>
      </Container>
    </Section>
  )
}
