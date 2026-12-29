import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { kopiykyToHryvnia, toCsv, type CsvCell } from '../../../../lib/csv'
import { buildXlsx, XLSX_CONTENT_TYPE } from '../../../../lib/xlsx'

interface RawPrice {
  amount: number
  currency_code: string
}

interface RawVariant {
  price_set?: { prices?: RawPrice[] }
}

interface RawModification {
  engine_code: string | null
}

interface RawStockItem {
  inventory_number: string
  type: string
  status: string
  reserved_until: string | null
  condition: string | null
  donor_make: string | null
  donor_model: string | null
  donor_year: number | null
  donor_vin: string | null
  donor_country: string | null
  equipment: string[] | null
  sold_at: string | null
  engine_code: string | null
  volume_cc: number | null
  fuel: string | null
  power_hp: number | null
  mileage_km: number | null
  warranty_months: number | null
  gearbox_type: string | null
  gearbox_code: string | null
  gears_count: number | null
  drive_type: string | null
  category: string | null
  oem_numbers: string[] | null
  product: {
    handle: string
    title: string
    variants?: RawVariant[]
    vehicle_modifications?: RawModification[]
  }
}

const HEADER: string[] = [
  'inventory_number',
  'type',
  'title',
  'price_uah',
  'status',
  'reserved_until',
  'condition',
  'donor_make',
  'donor_model',
  'donor_year',
  'donor_vin',
  'donor_country',
  'engine_code',
  'volume_cc',
  'fuel',
  'power_hp',
  'mileage_km',
  'warranty_months',
  'gearbox_type',
  'gearbox_code',
  'gears_count',
  'drive_type',
  'category',
  'oem_numbers',
  'equipment',
  'compat_engine_codes',
]

function extractUahPrice(variants?: RawVariant[]): number | null {
  const price = variants?.[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')
  return price ? price.amount : null
}

function asFormat(value: unknown): 'csv' | 'xlsx' {
  const raw = Array.isArray(value) ? value[0] : value
  return raw === 'csv' ? 'csv' : 'xlsx'
}

// Експорт складу: за замовчуванням .xlsx, `?format=csv` — CSV (round-trip з імпортом).
// Ціна в гривнях, сумісність через ';', плюс службові status / reserved_until.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const result = await query.graph<'stock_item'>({
    entity: 'stock_item',
    fields: [
      '*',
      'product.handle',
      'product.title',
      'product.variants.price_set.prices.*',
      'product.vehicle_modifications.engine_code',
    ],
    filters: {},
  })

  const items = result.data as unknown as RawStockItem[]
  items.sort((a, b) => a.inventory_number.localeCompare(b.inventory_number))

  const rows: CsvCell[][] = []
  for (const item of items) {
    const compatCodes = (item.product.vehicle_modifications ?? [])
      .map((modification) => modification.engine_code)
      .filter((code): code is string => Boolean(code))
      .join(';')

    rows.push([
      item.inventory_number,
      item.type,
      item.product.title,
      kopiykyToHryvnia(extractUahPrice(item.product.variants)),
      item.status,
      item.reserved_until ?? '',
      item.condition,
      item.donor_make,
      item.donor_model,
      item.donor_year,
      item.donor_vin,
      item.donor_country,
      item.engine_code,
      item.volume_cc,
      item.fuel,
      item.power_hp,
      item.mileage_km,
      item.warranty_months,
      item.gearbox_type,
      item.gearbox_code,
      item.gears_count,
      item.drive_type,
      item.category,
      item.oem_numbers?.join(';') ?? '',
      item.equipment?.join(';') ?? '',
      compatCodes,
    ])
  }

  const date = new Date().toISOString().slice(0, 10)

  if (asFormat(req.query.format) === 'csv') {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="stock-items-${date}.csv"`)
    res.send(toCsv([HEADER, ...rows]))
    return
  }

  const buffer = await buildXlsx({
    name: 'Склад',
    columns: HEADER.map((header) => ({ header })),
    rows,
  })

  res.setHeader('Content-Type', XLSX_CONTENT_TYPE)
  res.setHeader('Content-Disposition', `attachment; filename="stock-items-${date}.xlsx"`)
  res.send(buffer)
}
