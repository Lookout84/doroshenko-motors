import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { interpolate } from '@/lib/format'

/** Hero сторінки заміни двигуна: текст, дві кнопки та плейсхолдер медіа. */
export function ServiceHero() {
  return (
    <section className="bg-ink py-12 md:py-22">
      <Container className="grid gap-10 lg:grid-cols-[minmax(340px,1fr)_minmax(320px,460px)] lg:items-center lg:gap-14">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">
            {interpolate(uk.service.kicker, { city: site.city })}
          </p>

          <h1 className="mt-5 text-[44px] leading-[0.95] text-white md:text-[76px]">
            {uk.service.title}
          </h1>

          <p className="mt-6 max-w-[560px] text-[17px] text-muted-dark md:text-[18px]">
            {uk.service.lead}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#booking" variant="accent" size="lg">
              {uk.service.ctaBook}
            </ButtonLink>
            <ButtonLink href="/dviguny" variant="outline-light" size="lg">
              {uk.service.ctaPick}
            </ButtonLink>
          </div>
        </div>

        <div className="flex min-h-[220px] items-center justify-center rounded-card bg-ink-3 md:min-h-[380px]">
          <p className="px-6 text-center text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-dark">
            {uk.service.mediaPlaceholder}
          </p>
        </div>
      </Container>
    </section>
  )
}
