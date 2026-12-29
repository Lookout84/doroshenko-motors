import { cache } from 'react'
import type { DriveType, Fuel, GearboxType, ProductStatus, ProductType } from '@/lib/data/types'
import { STORE_HEADERS, storeUrl } from '@/lib/medusa/config'

export interface CatalogCardDto {
  id: string
  handle: string
  slug: string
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
  // Можуть бути відсутні у відповіді, закешованій до появи цих полів
  videoUrl?: string | null
  images?: string[]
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
  volumes: string[]
  engines: Array<{ volume: string; fuel: Fuel }>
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

export interface CheckoutOptions {
  /** Вартість доставки Новою поштою, грн. */
  novaPoshtaUah: number
  onlinePayment: boolean
}

export interface OrderDto {
  id: string
  status: 'new' | 'confirmed' | 'attention' | 'cancelled'
  /** Суми замовлення — у копійках. */
  items: Array<{ handle: string; title: string; price_uah: number }>
  total_uah: number
  delivery_method: 'pickup' | 'nova_poshta'
  delivery_cost_uah: number
  payment_method: 'online' | 'manager'
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
}

export interface OrderResponse {
  order: OrderDto
  payment: { data: string; signature: string } | null
}

export async function getCheckoutOptions(): Promise<CheckoutOptions> {
  const response = await fetch(storeUrl('/store/delivery-options'), {
    headers: STORE_HEADERS,
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`Medusa API ${response.status} /store/delivery-options`)
  const body = (await response.json()) as {
    options: Array<{ id: string; price_uah: number }>
    online_payment: boolean
  }
  const novaPoshta = body.options.find((option) => option.id === 'nova_poshta')
  return {
    novaPoshtaUah: Math.round((novaPoshta?.price_uah ?? 0) / 100),
    onlinePayment: body.online_payment,
  }
}

export async function getOrder(id: string): Promise<OrderResponse | null> {
  const response = await fetch(storeUrl(`/store/orders/${encodeURIComponent(id)}`), {
    headers: STORE_HEADERS,
    cache: 'no-store',
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Medusa API ${response.status} /store/orders`)
  return (await response.json()) as OrderResponse
}
