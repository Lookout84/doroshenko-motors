import Link from 'next/link'
import { cn } from '@/lib/cn'
import type { NavItem } from '@/lib/nav'

export interface NavListProps {
  items: NavItem[]
  /** Шлях активної сторінки (для підсвітки). */
  activeHref?: string | null
  /** Значення `?type=` активної сторінки каталогу. */
  activeType?: string | null
}

/** Список пунктів меню. Використовується і як fallback для Suspense. */
export function NavList({ items, activeHref, activeType }: NavListProps) {
  return (
    <ul className="flex items-center gap-2.5 2xl:gap-4">
      {items.map((item) => {
        const path = item.href.split('?')[0]
        const isActive = item.type
          ? activeHref === path && (activeType ?? 'engine') === item.type
          : activeHref === item.href

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'text-[14px] font-medium whitespace-nowrap text-paper transition-colors hover:text-white 2xl:text-[15px]',
                isActive &&
                  'text-white underline decoration-accent decoration-2 underline-offset-[10px]'
              )}
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
