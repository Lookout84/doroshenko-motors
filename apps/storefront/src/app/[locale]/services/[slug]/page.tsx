import Link from 'next/link'
import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { BookingForm } from '@/components/booking-form'
import { getDictionary } from '@/i18n/dictionaries'
import { getService } from '@/lib/api'
import { formatPriceUah } from '@/lib/format'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const dict = getDictionary(locale)
  const service = await getService(slug)
  if (!service) {
    return { title: dict.services.notFound, robots: { index: false, follow: true } }
  }
  return {
    title: service.title,
    description: service.description ?? dict.seo.servicesDescription,
    alternates: { canonical: `/${locale}/services/${slug}` },
  }
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>
}) {
  const { locale, slug } = await params
  const dict = getDictionary(locale)
  const service = await getService(slug)

  if (!service) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-lg font-medium">{dict.services.notFound}</p>
        <Link
          href={`/${locale}/services`}
          className="mt-4 inline-block text-sm text-zinc-500 hover:text-zinc-900"
        >
          {dict.services.back}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href={`/${locale}/services`} className="text-sm text-zinc-500 hover:text-zinc-900">
        {dict.services.back}
      </Link>

      <h1 className="mt-3 text-3xl font-bold">{service.title}</h1>
      {service.description && <p className="mt-3 text-zinc-600">{service.description}</p>}

      <div className="mt-6 flex gap-10">
        <div>
          <p className="text-sm text-zinc-500">{dict.services.priceFrom}</p>
          <p className="text-2xl font-semibold">{formatPriceUah(service.price_from)}</p>
        </div>
        <div>
          <p className="text-sm text-zinc-500">{dict.services.duration}</p>
          <p className="text-2xl font-semibold">
            {service.duration_hours} {dict.services.hours}
          </p>
        </div>
      </div>

      <BookingForm slug={service.slug} dict={dict} />
    </div>
  )
}
