import type { Metadata } from 'next'
import { ArrivalsSection } from '@/components/home/arrivals-section'
import { CallbackSection } from '@/components/home/callback-section'
import { Hero } from '@/components/home/hero'
import { ReplacementBanner } from '@/components/home/replacement-banner'
import { ServicesSection, serviceIcons } from '@/components/home/services-section'
import { WhySection } from '@/components/home/why-section'
import { PageShell } from '@/components/layout/page-shell'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { getArrivals } from '@/lib/data'
import { formatHryvnia, interpolate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: 'Doroshenko Motors — контрактні двигуни та КПП' },
  description: uk.home.seoDescription,
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const arrivals = await getArrivals()

  const services = [
    {
      title: uk.home.services.engines.title,
      text: uk.home.services.engines.text,
      href: '/dviguny',
      icon: serviceIcons.engines,
    },
    {
      title: uk.home.services.gearboxes.title,
      text: uk.home.services.gearboxes.text,
      href: '/dviguny?type=gearbox',
      icon: serviceIcons.gearboxes,
    },
    {
      title: uk.home.services.parts.title,
      text: uk.home.services.parts.text,
      href: '/dviguny?type=part',
      icon: serviceIcons.parts,
    },
    {
      title: uk.home.services.replacement.title,
      text: uk.home.services.replacement.text,
      href: '/zamina-dviguna',
      icon: serviceIcons.install,
      accent: true,
    },
  ]

  const why = [
    {
      title: interpolate(uk.home.why.warranty.title, { warranty: site.warrantyDays }),
      text: uk.home.why.warranty.text,
    },
    { title: uk.home.why.video.title, text: uk.home.why.video.text },
    { title: uk.home.why.vin.title, text: uk.home.why.vin.text },
    { title: uk.home.why.delivery.title, text: uk.home.why.delivery.text },
  ]

  return (
    <PageShell variant="home">
      <Hero />
      <ServicesSection title={uk.home.services.title} tiles={services} />
      <ArrivalsSection
        title={uk.home.arrivals.title}
        allLinkLabel={uk.home.arrivals.allEngines}
        allLinkHref="/dviguny"
        products={arrivals}
      />
      <WhySection title={uk.home.why.title} items={why} />
      <ReplacementBanner
        title={uk.home.banner.title}
        text={interpolate(uk.home.banner.text, {
          price: formatHryvnia(site.prices.engineWithReplacementFrom),
        })}
        cta={uk.home.banner.cta}
        ctaHref="/zamina-dviguna#booking"
        steps={uk.home.banner.steps}
      />
      <CallbackSection />
    </PageShell>
  )
}
