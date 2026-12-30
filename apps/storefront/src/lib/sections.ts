import { uk } from '@/i18n/uk'
import type { ProductType } from '@/lib/data/types'

/** Назва розділу каталогу: «Двигуни», «Коробки передач», «Запчастини». */
export const SECTION_LABELS: Record<ProductType, string> = {
  engine: uk.nav.engines,
  gearbox: uk.nav.gearboxes,
  part: uk.nav.parts,
}

/** Адреса розділу, за потреби — із маркою; двигуни є розділом за замовчуванням. */
export function sectionHref(type: ProductType, makeSlug?: string): string {
  const path = makeSlug ? `/dviguny/${makeSlug}` : '/dviguny'
  return type === 'engine' ? path : `${path}?type=${type}`
}
