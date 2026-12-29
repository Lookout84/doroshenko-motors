import type { Fuel, ProductType } from '@/lib/data/types'
import { normalizeVin } from '@/lib/vin'

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'mileage-asc'

export const SORT_KEYS: SortKey[] = ['newest', 'price-asc', 'price-desc', 'mileage-asc']

export const FUEL_OPTIONS: Fuel[] = ['diesel', 'petrol', 'hybrid', 'gas']

export const PRODUCT_TYPES: ProductType[] = ['engine', 'gearbox', 'part']

export const PAGE_SIZE = 6

export interface CatalogFilters {
  type: ProductType
  /** Пошук за кодом двигуна, КПП, OEM або інвентарним номером — у всіх розділах. */
  code?: string
  /** VIN клієнта: лише для пояснення, за яким визначено марку. */
  vin?: string
  make?: string
  model?: string
  year?: number
  volumes: string[]
  fuels: Fuel[]
  priceFrom?: number
  priceTo?: number
  mileageTo?: number
  hasVideo: boolean
  inStockOnly: boolean
  sort: SortKey
  page: number
}

export type SearchParamsLike = Record<string, string | string[] | undefined>

export const DEFAULT_FILTERS: CatalogFilters = {
  type: 'engine',
  volumes: [],
  fuels: [],
  hasVideo: false,
  inStockOnly: false,
  sort: 'newest',
  page: 1,
}

function firstValue(value: string | string[] | undefined): string | undefined {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value[0]
  return undefined
}

function splitList(value: string | string[] | undefined): string[] {
  if (!value) return []
  const raw = Array.isArray(value) ? value : [value]
  return raw
    .flatMap((entry) => entry.split(','))
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function toPositiveInt(value: string | undefined): number | undefined {
  if (!value) return undefined
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

function isSortKey(value: string | undefined): value is SortKey {
  return value !== undefined && (SORT_KEYS as string[]).includes(value)
}

/** Читає фільтри з searchParams. Невідомі значення ігноруються. */
export function parseFilters(params: SearchParamsLike): CatalogFilters {
  const typeValue = firstValue(params.type)
  const type: ProductType =
    typeValue && (PRODUCT_TYPES as string[]).includes(typeValue)
      ? (typeValue as ProductType)
      : DEFAULT_FILTERS.type

  const volumes = splitList(params.volume).filter((entry) => /^\d{1,2}\.\d$/.test(entry))
  const fuels = splitList(params.fuel).filter((entry) => (FUEL_OPTIONS as string[]).includes(entry))

  const sortValue = firstValue(params.sort)

  return {
    type,
    code: firstValue(params.code)?.trim().slice(0, 40) || undefined,
    vin: normalizeVin(firstValue(params.vin) ?? '') ?? undefined,
    make: firstValue(params.make) || undefined,
    model: firstValue(params.model) || undefined,
    year: toPositiveInt(firstValue(params.year)),
    volumes,
    fuels: fuels as Fuel[],
    priceFrom: toPositiveInt(firstValue(params.priceFrom)),
    priceTo: toPositiveInt(firstValue(params.priceTo)),
    mileageTo: toPositiveInt(firstValue(params.mileageTo)),
    hasVideo: firstValue(params.video) === '1',
    inStockOnly: firstValue(params.stock) === '1',
    sort: isSortKey(sortValue) ? sortValue : DEFAULT_FILTERS.sort,
    page: toPositiveInt(firstValue(params.page)) ?? 1,
  }
}

/** Серіалізує фільтри в query-рядок без значень за замовчуванням. */
export function buildQuery(filters: CatalogFilters): string {
  const params = new URLSearchParams()

  if (filters.type !== DEFAULT_FILTERS.type) params.set('type', filters.type)
  if (filters.code) params.set('code', filters.code)
  if (filters.vin) params.set('vin', filters.vin)
  if (filters.make) params.set('make', filters.make)
  if (filters.model) params.set('model', filters.model)
  if (filters.year) params.set('year', String(filters.year))
  if (filters.volumes.length > 0) params.set('volume', filters.volumes.join(','))
  if (filters.fuels.length > 0) params.set('fuel', filters.fuels.join(','))
  if (filters.priceFrom) params.set('priceFrom', String(filters.priceFrom))
  if (filters.priceTo) params.set('priceTo', String(filters.priceTo))
  if (filters.mileageTo) params.set('mileageTo', String(filters.mileageTo))
  if (filters.hasVideo) params.set('video', '1')
  if (filters.inStockOnly) params.set('stock', '1')
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))

  const query = params.toString()
  return query ? `?${query}` : ''
}

/** Кількість активних фільтрів (для лічильника на кнопці «Фільтри (N)»). */
export function countActiveFilters(filters: CatalogFilters): number {
  return (
    (filters.code ? 1 : 0) +
    (filters.make ? 1 : 0) +
    (filters.model ? 1 : 0) +
    (filters.year ? 1 : 0) +
    filters.volumes.length +
    filters.fuels.length +
    (filters.priceFrom ? 1 : 0) +
    (filters.priceTo ? 1 : 0) +
    (filters.mileageTo ? 1 : 0) +
    (filters.hasVideo ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0)
  )
}

export function hasAnyFilter(filters: CatalogFilters): boolean {
  return countActiveFilters(filters) > 0 || filters.vin !== undefined
}

/** Знімає всі фільтри; розділ каталогу й сортування лишаються. */
export function clearFilters(filters: CatalogFilters): CatalogFilters {
  return { ...DEFAULT_FILTERS, type: filters.type, sort: filters.sort }
}

/**
 * Адреса каталогу з фільтрами. На сторінці марки (/dviguny/audi) лишаємося, доки марка
 * та сама; якщо її змінено чи знято — переходимо до загального каталогу.
 */
export function catalogHref(filters: CatalogFilters, pathname: string): string {
  const makePath = filters.make ? `/dviguny/${filters.make}` : null
  return makePath === pathname
    ? `${makePath}${buildQuery({ ...filters, make: undefined })}`
    : `/dviguny${buildQuery(filters)}`
}
