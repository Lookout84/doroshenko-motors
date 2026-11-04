import { cache } from 'react'

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? 'http://localhost:9000'
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? ''

export type CatalogType = 'engine' | 'gearbox' | 'part'
export type StockStatus = 'available' | 'reserved' | 'sold'

export interface CatalogListItem {
  id: string
  handle: string
  title: string
  type: CatalogType
  status: StockStatus
  inventory_number: string
  price_uah: number | null
  spec: string | null
}

export interface CompatibilityEntry {
  modification: string
  engine_code: string | null
  generation: string
  generation_years: string | null
  model: string
  make: string
}

export interface StockDetail {
  inventory_number: string
  status: StockStatus
  reserved_until: string | null
  type: CatalogType
  condition: string | null
  donor_make: string | null
  donor_model: string | null
  donor_year: number | null
  donor_vin: string | null
  engine_code: string | null
  volume_cc: number | null
  fuel: string | null
  power_hp: number | null
  mileage_km: number | null
  warranty_months: number | null
  video_url: string | null
  gearbox_type: string | null
  gearbox_code: string | null
  gears_count: number | null
  drive_type: string | null
  category: string | null
  oem_numbers: string[] | null
}

export interface CatalogDetail {
  id: string
  handle: string
  title: string
  description: string | null
  thumbnail: string | null
  price_uah: number | null
  stock: StockDetail
  compatibility: CompatibilityEntry[]
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BACKEND_URL}${path}`, {
    headers: PUBLISHABLE_KEY ? { 'x-publishable-api-key': PUBLISHABLE_KEY } : undefined,
    cache: 'no-store',
  })
  if (!response.ok) {
    throw new Error(`Medusa API ${response.status}`)
  }
  return (await response.json()) as T
}

export const getCatalog = cache(async (type?: CatalogType): Promise<CatalogListItem[]> => {
  const query = type ? `?type=${type}` : ''
  const data = await fetchJson<{ items: CatalogListItem[] }>(`/store/catalog${query}`)
  return data.items
})

export const getCatalogItem = cache(async (handle: string): Promise<CatalogDetail | null> => {
  try {
    const data = await fetchJson<{ item: CatalogDetail }>(`/store/catalog/${handle}`)
    return data.item
  } catch {
    return null
  }
})

export interface SearchItem {
  handle: string
  title: string
  spec: string | null
  type: CatalogType
  status: StockStatus
  inventory_number: string
  price_uah: number | null
}

export const searchCatalog = cache(async (q: string, type?: CatalogType): Promise<SearchItem[]> => {
  const params = new URLSearchParams({ q })
  if (type) params.set('type', type)
  const data = await fetchJson<{ items: SearchItem[] }>(`/store/search?${params.toString()}`)
  return data.items
})

export interface ServiceDetail {
  id: string
  slug: string
  title: string
  description: string | null
  price_from: number
  duration_hours: number
}

export const getServices = cache(async (): Promise<ServiceDetail[]> => {
  const data = await fetchJson<{ services: ServiceDetail[] }>('/store/services')
  return data.services
})

export const getService = cache(async (slug: string): Promise<ServiceDetail | null> => {
  try {
    const data = await fetchJson<{ service: ServiceDetail }>(`/store/services/${slug}`)
    return data.service
  } catch {
    return null
  }
})
