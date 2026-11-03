import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'

type CatalogType = 'engine' | 'gearbox' | 'part'
type StockStatus = 'available' | 'reserved' | 'sold'

interface RawPrice {
  amount: number
  currency_code: string
}

interface RawVariant {
  id: string
  price_set?: { prices?: RawPrice[] }
}

interface RawProduct {
  id: string
  title: string
  handle: string
  thumbnail: string | null
  variants?: RawVariant[]
}

interface RawStockItem {
  inventory_number: string
  status: StockStatus
  type: CatalogType
  condition: string | null
  engine_code: string | null
  volume_cc: number | null
  fuel: string | null
  power_hp: number | null
  mileage_km: number | null
  gearbox_type: string | null
  gearbox_code: string | null
  gears_count: number | null
  category: string | null
  product: RawProduct
}

interface CatalogListItem {
  id: string
  handle: string
  title: string
  type: CatalogType
  status: StockStatus
  inventory_number: string
  price_uah: number | null
  spec: string | null
}

function extractUahPrice(variants?: RawVariant[]): number | null {
  const price = variants?.[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')
  return price ? price.amount : null
}

function buildSpec(item: RawStockItem): string | null {
  if (item.type === 'engine') {
    const parts = [
      item.engine_code,
      item.volume_cc ? `${(item.volume_cc / 1000).toFixed(1)} л` : null,
      item.fuel,
      item.power_hp ? `${item.power_hp} к.с.` : null,
    ]
    return parts.filter(Boolean).join(' • ') || null
  }
  if (item.type === 'gearbox') {
    const parts = [
      item.gearbox_code,
      item.gearbox_type,
      item.gears_count ? `${item.gears_count}-ст.` : null,
    ]
    return parts.filter(Boolean).join(' • ') || null
  }
  return item.category ?? null
}

function parsePositiveInt(value: unknown, fallback: number): number {
  if (typeof value !== 'string') {
    return fallback
  }
  const parsed = Number.parseInt(value, 10)
  return Number.isNaN(parsed) ? fallback : parsed
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const type = req.query.type as string | undefined
  const limit = parsePositiveInt(req.query.limit, 60)
  const offset = parsePositiveInt(req.query.offset, 0)

  const filters: Record<string, string> = {}
  if (type === 'engine' || type === 'gearbox' || type === 'part') {
    filters.type = type
  }

  const result = await query.graph<'stock_item'>({
    entity: 'stock_item',
    fields: ['*', 'product.*', 'product.variants.*', 'product.variants.price_set.prices.*'],
    filters,
    pagination: { take: limit, skip: offset },
  })

  const items = result.data as unknown as RawStockItem[]

  const catalog: CatalogListItem[] = items.map((item) => ({
    id: item.product.id,
    handle: item.product.handle,
    title: item.product.title,
    type: item.type,
    status: item.status,
    inventory_number: item.inventory_number,
    price_uah: extractUahPrice(item.product.variants),
    spec: buildSpec(item),
  }))

  res.json({ items: catalog, count: catalog.length })
}
