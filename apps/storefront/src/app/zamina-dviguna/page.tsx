import type { Metadata } from 'next'
import { PageShell } from '@/components/layout/page-shell'
import { BookingSection } from '@/components/service/booking-section'
import { FaqSection } from '@/components/service/faq-section'
import { PackagesSection } from '@/components/service/packages-section'
import { ProcessSection } from '@/components/service/process-section'
import { ServiceHero } from '@/components/service/service-hero'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'

export const metadata: Metadata = {
  title: uk.service.title,
  description: uk.service.lead,
  alternates: { canonical: '/zamina-dviguna' },
}

/** LocalBusiness для сторінки сервісу: адреса, години роботи, телефон. */
const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  name: site.name,
  description: uk.service.lead,
  telephone: site.phoneLabel,
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'UA',
    addressLocality: site.city,
    streetAddress: site.address,
  },
  openingHours: 'Mo-Sa 09:00-18:00',
  priceRange: '₴₴',
  makesOffer: {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: uk.service.title,
      description: uk.service.lead,
    },
    priceCurrency: 'UAH',
    price: site.prices.replacementFrom,
  },
}

export default function ReplacementPage() {
  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
      />
      <ServiceHero />
      <ProcessSection />
      <PackagesSection />
      <BookingSection />
      <FaqSection />
    </PageShell>
  )
}
