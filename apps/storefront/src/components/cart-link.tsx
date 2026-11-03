'use client'

import Link from 'next/link'
import { useCart } from '@/lib/cart-context'

interface CartLinkProps {
  locale: string
  label: string
}

export function CartLink({ locale, label }: CartLinkProps) {
  const { count } = useCart()
  return (
    <Link href={`/${locale}/cart`} className="text-sm font-semibold text-zinc-900">
      {label}
      {count > 0 ? ` (${count})` : ''}
    </Link>
  )
}
