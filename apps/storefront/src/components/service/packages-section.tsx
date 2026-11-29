import { Container } from '@/components/ui/container'
import { Section } from '@/components/ui/section'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { formatHryvnia, interpolate } from '@/lib/format'

interface PackageProps {
  title: string
  subtitle: string
  badge?: string
  price: number
  features: readonly string[]
  dark?: boolean
}

function PackageCard({ title, subtitle, badge, price, features, dark = false }: PackageProps) {
  return (
    <div
      className={cn(
        'relative rounded-panel p-7 md:p-8',
        dark ? 'bg-ink' : 'border border-line bg-card'
      )}
    >
      {badge && (
        <p className="mb-4 inline-flex min-h-7 items-center rounded-btn bg-accent px-2.5 text-[12px] font-semibold text-ink">
          {badge}
        </p>
      )}

      <h3 className={cn('text-[28px] md:text-[32px]', dark ? 'text-white' : 'text-ink')}>
        {title}
      </h3>
      <p className={cn('mt-2 text-[14px]', dark ? 'text-muted-dark' : 'text-muted')}>{subtitle}</p>

      <p
        className={cn(
          'mt-6 font-display text-[36px] leading-none font-bold md:text-[40px]',
          dark ? 'text-white' : 'text-ink'
        )}
      >
        <span className={cn('text-[15px] font-medium', dark ? 'text-muted-dark' : 'text-muted')}>
          {uk.service.packages.laborOnly.pricePrefix}{' '}
        </span>
        {formatHryvnia(price)}
      </p>

      <ul className="mt-7">
        {features.map((feature) => (
          <li
            key={feature}
            className={cn(
              'border-t py-3.5 text-[15px]',
              dark ? 'border-line-dark-2 text-white' : 'border-line text-ink'
            )}
          >
            {interpolate(feature, { days: site.warrantyDays })}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Два пакети послуги: «Тільки заміна» і «Двигун + заміна». */
export function PackagesSection() {
  const { laborOnly, withEngine } = uk.service.packages

  return (
    <Section className="bg-paper pt-0">
      <Container className="grid gap-5 md:grid-cols-2">
        <PackageCard
          title={laborOnly.title}
          subtitle={laborOnly.subtitle}
          price={site.prices.replacementFrom}
          features={laborOnly.features}
        />
        <PackageCard
          title={withEngine.title}
          subtitle={withEngine.subtitle}
          badge={withEngine.badge}
          price={site.prices.engineWithReplacementFrom}
          features={withEngine.features}
          dark
        />
      </Container>
    </Section>
  )
}
