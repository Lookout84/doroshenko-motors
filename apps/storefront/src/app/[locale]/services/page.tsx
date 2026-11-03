import Link from 'next/link'
import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { getDictionary } from '@/i18n/dictionaries'
import { getServices } from '@/lib/api'
import { formatPriceUah } from '@/lib/format'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  const dict = getDictionary(locale)
  return {
    title: dict.seo.servicesTitle,
    description: dict.seo.servicesDescription,
    alternates: { canonical: `/${locale}/services` },
  }
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const dict = getDictionary(locale)
  const services = await getServices()

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">{dict.services.title}</h1>

      <div className="mt-6 space-y-4">
        {services.map((service) => (
          <Link
            key={service.id}
            href={`/${locale}/services/${service.slug}`}
            className="block rounded-lg border border-zinc-200 bg-white p-5 transition hover:border-zinc-300 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">{service.title}</h2>
                {service.description && (
                  <p className="mt-1 text-sm text-zinc-500">{service.description}</p>
                )}
                <p className="mt-2 text-sm text-zinc-500">
                  {dict.services.duration}: {service.duration_hours} {dict.services.hours}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm text-zinc-500">{dict.services.priceFrom}</p>
                <p className="text-lg font-semibold">{formatPriceUah(service.price_from)}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
