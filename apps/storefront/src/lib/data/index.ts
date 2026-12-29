import type { CatalogCardDto, CatalogFacetsDto, CatalogListResponse } from '@/lib/api'
import { getCatalog, getCatalogFacets } from '@/lib/api'
import { toCatalogParams } from '@/lib/catalog-query'
import { PAGE_SIZE, type CatalogFilters } from '@/lib/filters'
import { uk } from '@/i18n/uk'
import type { Product, ProductType } from './types'

export * from './types'

/** Картка Medusa → контракт Product, з яким працюють компоненти. */
export function toProduct(dto: CatalogCardDto): Product {
  return {
    id: dto.id,
    handle: dto.handle,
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

/** Позиція за чистим шляхом /dviguny/[make]/[engineCode]. */
export async function getProduct(makeSlug: string, engineCode: string): Promise<Product | null> {
  const params = new URLSearchParams({
    make: makeSlug,
    code: engineCode,
    sort: 'newest',
    perPage: '10',
  })
  const response = await getCatalog(params)
  const match =
    response.items.find(
      (item) =>
        item.makeSlug === makeSlug && item.engineCode.toLowerCase() === engineCode.toLowerCase()
    ) ??
    response.items.find((item) => item.engineCode.toLowerCase() === engineCode.toLowerCase()) ??
    response.items[0]

  return match ? toProduct(match) : null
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
