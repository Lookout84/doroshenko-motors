import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'

interface BannerProps {
  title: string
  text: string
  cta: string
  ctaHref: string
  steps: readonly string[]
}

/** Accent-банер «Заміна двигуна під ключ»: заголовок + нумеровані кроки. */
export function ReplacementBanner({ title, text, cta, ctaHref, steps }: BannerProps) {
  return (
    <section className="bg-accent py-11 md:py-16" id="replacement">
      <Container className="grid gap-8 lg:grid-cols-[1fr_minmax(360px,520px)] lg:items-center lg:gap-12">
        <div>
          <h2 className="text-[38px] leading-[0.98] text-ink md:text-[56px]">{title}</h2>
          <p className="mt-4 max-w-[520px] text-[17px] leading-snug text-ink">{text}</p>
          <ButtonLink href={ctaHref} variant="ink" size="lg" className="mt-6 w-full sm:w-auto">
            {cta}
          </ButtonLink>
        </div>

        <ol className="space-y-2.5">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-card bg-[rgba(255,255,255,0.45)] px-4 py-3 text-[15px] font-medium text-ink"
            >
              <span className="font-display text-[18px] font-bold leading-none">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
