import type { CatalogCardDto, CatalogFacetsDto, CatalogListResponse } from '@/lib/api'
import { getCatalog, getCatalogFacets } from '@/lib/api'
import { toCatalogParams } from '@/lib/catalog-query'
import { PAGE_SIZE, type CatalogFilters } from '@/lib/filters'
import { uk } from '@/i18n/uk'
import type { Product, ProductType } from './types'

export * from './types'

/** Картка Medusa → контракт Product, з яким працюють компоненти. */
export function toProduct(dto: CatalogCardDto & { description?: string | null }): Product {
  return {
    id: dto.id,
    handle: dto.handle,
    slug: dto.slug,
    type: dto.type,
    status: dto.status,
    makeSlug: dto.makeSlug,
    makeName: dto.makeName,
    engineCode: dto.engineCode,
    volumeCc: dto.volumeCc,
    fuel: dto.fuel,
    powerHp: dto.powerHp,
    mileageKm: dto.mileageKm,
    priceUah: dto.priceUah,
    hasVideo: dto.hasVideo,
    videoUrl: dto.videoUrl ?? null,
    images: dto.images ?? [],
    description: dto.description ?? null,
    inventoryNumber: dto.inventoryNumber,
    condition: dto.condition,
    year: dto.year,
    donor: dto.donor,
    equipment: dto.equipment,
    gearbox: dto.gearbox,
    partCategory: dto.partCategory,
    soldAt: dto.soldAt,
  }
}

export function productHref(product: Product): string {
  return `/dviguny/${product.makeSlug}/${product.slug}`
}

/** Вид позиції: «Двигун», «КПП», а для запчастини — її категорія («Турбіна»). */
export function productKind(product: Product): string {
  if (product.type === 'part' && product.partCategory) return product.partCategory
  return uk.product.kinds[product.type]
}

/** Повна назва: «КПП Skoda DQ200». */
export function productName(product: Product): string {
  return `${productKind(product)} ${product.makeName} ${product.engineCode}`
}

/** Авто-донор: «Skoda Octavia, 2015»; невідомі частини пропускаємо. */
export function donorLabel(product: Product): string {
  const car = [product.donor.make, product.donor.model].filter(Boolean).join(' ')
  return [car, product.donor.year > 0 ? String(product.donor.year) : ''].filter(Boolean).join(', ')
}

export function gearboxLabel(product: Product): string | null {
  if (!product.gearbox) return null
  const { type, gears } = product.gearbox
  return [uk.detailGearbox[type], gears > 0 ? `${gears} ст.` : ''].filter(Boolean).join(', ')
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

  const gearbox = gearboxLabel(product)
  if (product.type === 'gearbox' && gearbox) return [...parts, gearbox].join(' · ')

  const volume = volumeLabel(product)
  if (volume) parts.push(volume)
  const fuel = fuelLabel(product)
  if (fuel) parts.push(fuel.toLowerCase())
  if (product.type === 'part' && product.partCategory) parts.push(product.partCategory)

  return parts.join(' · ')
}

export function mileageLabel(product: Product): string | null {
  const value = mileageValue(product)
  return value ? `${uk.labels.mileagePrefix} ${value}` : null
}

/** Пробіг без префікса — для рядків/таблиць: "168 тис. км"; null — невідомий. */
export function mileageValue(product: Product): string | null {
  if (product.mileageKm <= 0) return null
  return uk.labels.mileageValue.replace('{value}', String(Math.round(product.mileageKm / 1000)))
}

export function photoLabel(type: ProductType): string {
  return uk.catalog.photoLabels[type]
}

export interface CatalogResult {
  items: Product[]
  total: number
  page: number
  pageCount: number
}

function mapResult(response: CatalogListResponse): CatalogResult {
  return {
    items: response.items.map(toProduct),
    total: response.total,
    page: response.page,
    pageCount: response.pageCount,
  }
}

/** Каталог із фільтрами, сортуванням і пагінацією — усе рахує бекенд. */
export async function filterProducts(filters: CatalogFilters): Promise<CatalogResult> {
  const response = await getCatalog(toCatalogParams(filters, { perPage: PAGE_SIZE }))
  return mapResult(response)
}

/** Усі позиції (для sitemap): обходить пагінацію бекенду. */
export async function getAllProducts(): Promise<Product[]> {
  const perPage = 200
  const collected: Product[] = []
  let page = 1
  let pageCount = 1

  do {
    const params = new URLSearchParams({
      perPage: String(perPage),
      page: String(page),
      sort: 'newest',
    })
    const response = await getCatalog(params)
    collected.push(...response.items.map(toProduct))
    pageCount = response.pageCount
    page += 1
  } while (page <= pageCount)

  return collected
}

export type ProductLookup = { product: Product } | { redirectTo: string; permanent: boolean }

/**
 * Позиція за адресою /dviguny/[make]/[slug]. Стара адреса з самим кодом
 * (/dviguny/skoda/BKC) веде на позицію, а якщо таких кілька — на пошук за кодом.
 */
export async function findProduct(make: string, slug: string): Promise<ProductLookup | null> {
  const bySlug = await getCatalog(new URLSearchParams({ slug: slug.toLowerCase(), perPage: '1' }))
  const found = bySlug.items[0]
  if (found) {
    const product = toProduct(found)
    if (product.makeSlug === make && product.slug === slug) return { product }
    return { redirectTo: productHref(product), permanent: true }
  }

  const byCode = await getCatalog(new URLSearchParams({ make, code: slug, perPage: '50' }))
  const exact = byCode.items.filter((item) => item.engineCode.toLowerCase() === slug.toLowerCase())
  const [first] = exact
  if (!first) return null
  return {
    redirectTo:
      exact.length === 1
        ? productHref(toProduct(first))
        : `/dviguny?${new URLSearchParams({ code: slug, make }).toString()}`,
    permanent: false,
  }
}

/** Схожі позиції того самого типу, спершу доступні. */
export async function getSimilarProducts(product: Product, limit = 3): Promise<Product[]> {
  const params = new URLSearchParams({
    type: product.type,
    exclude: product.id,
    sort: 'newest',
    perPage: '30',
  })
  const response = await getCatalog(params)
  return response.items
    .map(toProduct)
    .sort((a, b) => Number(a.status !== 'available') - Number(b.status !== 'available'))
    .slice(0, limit)
}

/** Опції фільтрів (марки, моделі, роки) з бекенду. */
export async function getFacets(type?: ProductType): Promise<CatalogFacetsDto> {
  return getCatalogFacets(type)
}

/** «Нові надходження» для головної: останні 3 двигуни + 1 КПП. */
export async function getArrivals(): Promise<Product[]> {
  const [engines, gearboxes] = await Promise.all([
    getCatalog(new URLSearchParams({ type: 'engine', sort: 'newest', perPage: '3', page: '1' })),
    getCatalog(new URLSearchParams({ type: 'gearbox', sort: 'newest', perPage: '1', page: '1' })),
  ])
  return [...engines.items, ...gearboxes.items].map(toProduct)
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
