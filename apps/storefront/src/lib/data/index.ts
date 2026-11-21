import { uk } from '@/i18n/uk'
import { PAGE_SIZE, type CatalogFilters, type SortKey } from '@/lib/filters'
import { products } from './mock'
import type { Product, ProductType } from './types'

export * from './types'
export { products }

/** Ціна в гривнях у форматі каталогу. */
export function productHref(product: Product): string {
  return `/dviguny/${product.makeSlug}/${product.engineCode}`
}

export function volumeLabel(product: Product): string | null {
  if (product.volumeCc === 0) return null
  return `${(product.volumeCc / 1000).toFixed(1)} л`
}

export function fuelLabel(product: Product): string | null {
  return product.fuel ? uk.filters.fuels[product.fuel] : null
}

/** Рядок «Марка · об'єм · паливо» (для КПП — «Марка · робот, 7 ст.»). */
export function productSubtitle(product: Product): string {
  const parts: string[] = [product.makeName]

  if (product.type === 'gearbox' && product.gearbox) {
    parts.push(`${uk.detailGearbox[product.gearbox.type]}, ${product.gearbox.gears} ст.`)
    return parts.join(' · ')
  }

  const volume = volumeLabel(product)
  if (volume) parts.push(volume)
  const fuel = fuelLabel(product)
  if (fuel) parts.push(fuel.toLowerCase())
  if (product.type === 'part' && product.partCategory) parts.push(product.partCategory)

  return parts.join(' · ')
}

export function mileageLabel(product: Product): string {
  return uk.labels.mileage.replace('{value}', String(Math.round(product.mileageKm / 1000)))
}

/** Пробіг без префікса — для рядків/таблиць: "168 тис. км". */
export function mileageValue(product: Product): string {
  return uk.labels.mileageValue.replace('{value}', String(Math.round(product.mileageKm / 1000)))
}

export function photoLabel(type: ProductType): string {
  return uk.catalog.photoLabels[type]
}

export function getAllProducts(): Product[] {
  return products
}

export function getProduct(makeSlug: string, engineCode: string): Product | null {
  return (
    products.find(
      (product) =>
        product.makeSlug === makeSlug &&
        product.engineCode.toLowerCase() === engineCode.toLowerCase()
    ) ?? null
  )
}

/** Схожі позиції того самого типу, спершу доступні. */
export function getSimilarProducts(product: Product, limit = 3): Product[] {
  return products
    .filter((entry) => entry.id !== product.id && entry.type === product.type)
    .sort((a, b) => Number(a.status !== 'available') - Number(b.status !== 'available'))
    .slice(0, limit)
}

export function getMakes(
  productsList: Product[] = products
): Array<{ slug: string; name: string }> {
  const map = new Map<string, string>()
  for (const product of productsList) {
    map.set(product.makeSlug, product.makeName)
  }
  return [...map]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getModels(
  makeSlug: string | undefined,
  productsList: Product[] = products
): string[] {
  if (!makeSlug) return []
  return [
    ...new Set(productsList.filter((p) => p.makeSlug === makeSlug).map((p) => p.donor.model)),
  ].sort((a, b) => a.localeCompare(b))
}

export function getYears(productsList: Product[] = products): number[] {
  return [...new Set(productsList.map((product) => product.year))].sort((a, b) => b - a)
}

function matchesFilters(product: Product, filters: CatalogFilters, ignoreType = false): boolean {
  if (!ignoreType && product.type !== filters.type) return false
  if (filters.make && product.makeSlug !== filters.make) return false
  if (filters.model && product.donor.model !== filters.model) return false
  if (filters.year && product.year !== filters.year) return false

  if (filters.volumes.length > 0) {
    const liters = product.volumeCc / 1000
    const matchesVolume = filters.volumes.some(
      (option) => Math.abs(liters - Number.parseFloat(option)) < 0.05
    )
    if (!matchesVolume) return false
  }

  if (filters.fuels.length > 0) {
    if (!product.fuel || !filters.fuels.includes(product.fuel)) return false
  }

  if (filters.priceFrom && product.priceUah < filters.priceFrom) return false
  if (filters.priceTo && product.priceUah > filters.priceTo) return false
  if (filters.mileageTo && product.mileageKm > filters.mileageTo * 1000) return false
  if (filters.hasVideo && !product.hasVideo) return false
  if (filters.inStockOnly && product.status !== 'available') return false

  return true
}

function sortProducts(list: Product[], sort: SortKey): Product[] {
  const sorted = [...list]
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.priceUah - b.priceUah)
    case 'price-desc':
      return sorted.sort((a, b) => b.priceUah - a.priceUah)
    case 'mileage-asc':
      return sorted.sort((a, b) => a.mileageKm - b.mileageKm)
    case 'newest':
    default:
      return sorted.sort((a, b) => b.year - a.year || a.priceUah - b.priceUah)
  }
}

export interface CatalogResult {
  items: Product[]
  total: number
  page: number
  pageCount: number
}

/** Застосовує фільтри, сортування й пагінацію. */
export function filterProducts(
  filters: CatalogFilters,
  productsList: Product[] = products
): CatalogResult {
  const matched = sortProducts(
    productsList.filter((product) => matchesFilters(product, filters)),
    filters.sort
  )
  const pageCount = Math.max(1, Math.ceil(matched.length / PAGE_SIZE))
  const page = Math.min(Math.max(filters.page, 1), pageCount)
  const start = (page - 1) * PAGE_SIZE

  return {
    items: matched.slice(start, start + PAGE_SIZE),
    total: matched.length,
    page,
    pageCount,
  }
}

/**
 * Кількість збігів без пагінації — для кнопки «Показати N двигунів»
 * і лічильника в шапці каталогу.
 */
export function countMatches(filters: CatalogFilters, productsList: Product[] = products): number {
  return productsList.filter((product) => matchesFilters(product, filters)).length
}

/** Номери боків пагінації з многоточієм: [1, 2, '…', 12]. */
export function paginationItems(page: number, pageCount: number): Array<number | 'ellipsis'> {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  const items: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(pageCount - 1, page + 1)

  if (start > 2) items.push('ellipsis')
  for (let index = start; index <= end; index += 1) items.push(index)
  if (end < pageCount - 1) items.push('ellipsis')
  items.push(pageCount)

  return items
}
