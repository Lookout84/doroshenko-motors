import { uk } from '@/i18n/uk'

export interface NavItem {
  label: string
  href: string
  /** Значення `?type=` для розділів каталогу (для підсвітки активного пункту). */
  type?: 'engine' | 'gearbox' | 'part'
}

/**
 * Головне меню. Розділи «Коробки передач» і «Запчастини» поки що ведуть у той самий
 * каталог із фільтром за типом — окремих макетів для них немає.
 */
export const navItems: NavItem[] = [
  { label: uk.nav.engines, href: '/dviguny', type: 'engine' },
  { label: uk.nav.gearboxes, href: '/dviguny?type=gearbox', type: 'gearbox' },
  { label: uk.nav.parts, href: '/dviguny?type=part', type: 'part' },
  { label: uk.nav.replacement, href: '/zamina-dviguna' },
  { label: uk.nav.warranty, href: '/garantiya' },
  { label: uk.nav.contacts, href: '/#contacts' },
]
