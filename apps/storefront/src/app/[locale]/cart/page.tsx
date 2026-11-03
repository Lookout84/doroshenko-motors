import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { CartView } from '@/components/cart-view'
import { getDictionary } from '@/i18n/dictionaries'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  const dict = getDictionary(locale)
  return {
    title: dict.seo.cartTitle,
    robots: { index: false, follow: false },
  }
}

export default async function CartPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const dict = getDictionary(locale)

  return <CartView locale={locale} dict={dict} />
}
