import { cache } from 'react'
import type { DriveType, Fuel, GearboxType, ProductStatus, ProductType } from '@/lib/data/types'
import { STORE_HEADERS, storeUrl } from '@/lib/medusa/config'

export interface CatalogCardDto {
  id: string
  handle: string
  type: ProductType
  status: ProductStatus
  makeSlug: string
  makeName: string
  engineCode: string
  volumeCc: number
  fuel: Fuel | null
  powerHp: number | null
  mileageKm: number
  priceUah: number
  hasVideo: boolean
  inventoryNumber: string
  condition: string
  year: number
  donor: {
    make: string
    model: string
    year: number
    vin: string
    country: string
  }
  equipment: string[]
  gearbox?: { type: GearboxType; gears: number; drive: DriveType }
  partCategory?: string
  soldAt?: string
  reservedUntil?: string | null
}

export interface CatalogListResponse {
  items: CatalogCardDto[]
  total: number
  page: number
  pageCount: number
}

export interface CatalogFacetsDto {
  makes: Array<{ slug: string; name: string }>
  modelsByMake: Record<string, string[]>
  years: number[]
}

/** Кеш даних каталогу: 60 с; узгоджується зі сторінками, які читають цей шар. */
const CATALOG_REVALIDATE_SECONDS = 60

async function fetchJson<T>(path: string, params?: URLSearchParams): Promise<T> {
  const response = await fetch(storeUrl(path, params), {
    headers: STORE_HEADERS,
    next: { revalidate: CATALOG_REVALIDATE_SECONDS, tags: ['catalog'] },
  })
  if (!response.ok) {
    throw new Error(`Medusa API ${response.status} ${path}`)
  }
  return (await response.json()) as T
}

export const getCatalog = cache(async (params: URLSearchParams): Promise<CatalogListResponse> =>
  fetchJson<CatalogListResponse>('/store/catalog', params)
)

export const getCatalogFacets = cache(async (type?: ProductType): Promise<CatalogFacetsDto> => {
  const params = new URLSearchParams()
  if (type) params.set('type', type)
  return fetchJson<CatalogFacetsDto>('/store/catalog/facets', params)
})
