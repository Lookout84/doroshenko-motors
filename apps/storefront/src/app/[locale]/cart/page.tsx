import type { Locale } from '@doroshenko-motors/shared'
import { CartView } from '@/components/cart-view'
import { getDictionary } from '@/i18n/dictionaries'

export default async function CartPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const dict = getDictionary(locale)

  return <CartView locale={locale} dict={dict} />
}
