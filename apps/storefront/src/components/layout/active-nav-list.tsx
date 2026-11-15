'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { NavList } from '@/components/layout/nav-list'
import type { NavItem } from '@/lib/nav'

/** Пункти меню з визначенням активного стану (потребує searchParams → під Suspense). */
export function ActiveNavList({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return <NavList items={items} activeHref={pathname} activeType={searchParams.get('type')} />
}
