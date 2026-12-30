import { EngineFinderForm } from '@/components/home/engine-finder-form'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { getFacets } from '@/lib/data'
import { interpolate } from '@/lib/format'

const STATS = [
  { value: site.stats.engines, label: uk.home.hero.stats.engines },
  { value: site.stats.gearboxes, label: uk.home.hero.stats.gearboxes },
  { value: String(site.warrantyDays), label: uk.home.hero.stats.warranty },
]

/** Hero головної: заголовок, лічильники та форма підбору двигуна. */
export async function Hero() {
  const facets = await getFacets('engine')

  return (
    <section className="bg-ink py-12 md:py-22">
      <Container className="grid items-center gap-10 lg:grid-cols-[minmax(340px,1fr)_minmax(360px,440px)] lg:gap-14">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">
            {uk.home.hero.kicker}
          </p>

          <h1 className="mt-5 whitespace-pre-line text-[44px] leading-[0.95] text-white md:text-hero">
            {uk.home.hero.title}
          </h1>

          <p className="mt-6 max-w-[520px] text-[18px] text-muted-dark">
            {interpolate(uk.home.hero.lead, { warranty: site.warrantyDays })}
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-4 md:flex md:flex-wrap md:gap-x-12 md:gap-y-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dd className="font-display text-[32px] font-bold leading-none text-white md:text-[40px]">
                  {stat.value}
                </dd>
                <dt className="mt-1.5 text-[12px] leading-snug text-muted-dark md:text-[14px]">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        <EngineFinderForm facets={facets} />
      </Container>
    </section>
  )
}
