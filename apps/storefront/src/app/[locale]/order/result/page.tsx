import Link from 'next/link'
import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { getDictionary } from '@/i18n/dictionaries'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  const dict = getDictionary(locale)
  return { title: dict.payment.resultTitle, robots: { index: false, follow: false } }
}

export default async function OrderResultPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const dict = getDictionary(locale)

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{dict.payment.resultTitle}</h1>
      <p className="mt-4 text-zinc-600">{dict.payment.resultNote}</p>
      <Link
        href={`/${locale}/catalog`}
        className="mt-6 inline-block text-sm text-zinc-500 hover:text-zinc-900"
      >
        {dict.cart.toCatalog}
      </Link>
    </div>
  )
}
