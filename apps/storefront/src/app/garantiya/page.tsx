import type { Metadata } from 'next'
import { TextPage } from '@/components/content/text-page'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { interpolate } from '@/lib/format'

export const metadata: Metadata = {
  title: uk.warrantyPage.title,
  description: interpolate(uk.warrantyPage.lead, { days: site.warrantyDays }),
  alternates: { canonical: '/garantiya' },
  robots: site.policiesReady ? undefined : { index: false, follow: true },
}

export default function WarrantyPage() {
  return (
    <TextPage
      title={uk.warrantyPage.title}
      lead={interpolate(uk.warrantyPage.lead, { days: site.warrantyDays })}
      sections={uk.warrantyPage.sections}
    />
  )
}
