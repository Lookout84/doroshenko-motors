import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { AdminStockItemsQuery } from './validators'

type StockStatus = 'available' | 'reserved' | 'sold'
type StockType = 'engine' | 'gearbox' | 'part'

interface RawPrice {
  amount: number
  currency_code: string
}

interface RawVariant {
  price_set?: { prices?: RawPrice[] }
}

interface RawProduct {
  handle: string
  title: string
  variants?: RawVariant[]
}

interface RawStockItem {
  id: string
  inventory_number: string
  status: StockStatus
  reserved_until: string | null
  order_id: string | null
  video_url: string | null
  type: StockType
  condition: string | null
  donor_make: string | null
  donor_model: string | null
  donor_year: number | null
  engine_code: string | null
  gearbox_code: string | null
  mileage_km: number | null
  product: RawProduct
}

interface AdminStockItemDto {
  id: string
  inventory_number: string
  status: StockStatus
  reserved_until: string | null
  order_id: string | null
  video_url: string | null
  type: StockType
  condition: string | null
  donor_make: string | null
  donor_model: string | null
  donor_year: number | null
  engine_code: string | null
  gearbox_code: string | null
  mileage_km: number | null
  price_uah: number | null
  product_handle: string
  product_title: string
}

function asString(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return undefined
}

function extractUahPrice(variants?: RawVariant[]): number | null {
  const price = variants?.[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')
  return price ? price.amount : null
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminStockItemsQuery.safeParse({
    status: asString(req.query.status),
    type: asString(req.query.type),
    q: asString(req.query.q),
    handle: asString(req.query.handle),
  })

  if (!parsed.success) {
    res.status(400).json({ message: 'Невірні параметри фільтрації' })
    return
  }

  const filters = parsed.data
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const result = await query.graph<'stock_item'>({
    entity: 'stock_item',
    fields: ['*', 'product.handle', 'product.title', 'product.variants.price_set.prices.*'],
    filters: {},
  })

  const rows = result.data as unknown as RawStockItem[]

  let items: AdminStockItemDto[] = rows.map((item) => ({
    id: item.id,
    inventory_number: item.inventory_number,
    status: item.status,
    reserved_until: item.reserved_until,
    order_id: item.order_id,
    video_url: item.video_url,
    type: item.type,
    condition: item.condition,
    donor_make: item.donor_make,
    donor_model: item.donor_model,
    donor_year: item.donor_year,
    engine_code: item.engine_code,
    gearbox_code: item.gearbox_code,
    mileage_km: item.mileage_km,
    price_uah: extractUahPrice(item.product.variants),
    product_handle: item.product.handle,
    product_title: item.product.title,
  }))

  if (filters.status) {
    items = items.filter((item) => item.status === filters.status)
  }
  if (filters.type) {
    items = items.filter((item) => item.type === filters.type)
  }
  if (filters.handle) {
    items = items.filter((item) => item.product_handle === filters.handle)
  }
  if (filters.q) {
    const needle = filters.q.toLowerCase()
    items = items.filter((item) =>
      [
        item.inventory_number,
        item.product_handle,
        item.product_title,
        item.donor_make,
        item.donor_model,
      ]
        .filter((value): value is string => typeof value === 'string')
        .some((value) => value.toLowerCase().includes(needle))
    )
  }

  items.sort((a, b) => a.inventory_number.localeCompare(b.inventory_number))

  res.json({ items, count: items.length })
}
