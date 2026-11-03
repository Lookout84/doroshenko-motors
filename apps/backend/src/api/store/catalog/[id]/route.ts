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

interface RawStockItem {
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

interface RawMake {
  name: string
}

interface RawModel {
  name: string
  make: RawMake | null
}

interface RawGeneration {
  name: string
  year_start: number | null
  year_end: number | null
  model: RawModel | null
}

interface RawModification {
  name: string
  engine_code: string | null
  generation: RawGeneration | null
}

interface RawProduct {
  id: string
  title: string
  handle: string
  description: string | null
  thumbnail: string | null
  stock_item: RawStockItem | null
  vehicle_modifications: RawModification[]
  variants: RawVariant[]
}

interface CompatibilityEntry {
  modification: string
  engine_code: string | null
  generation: string
  generation_years: string | null
  model: string
  make: string
}

interface CatalogDetail {
  id: string
  handle: string
  title: string
  description: string | null
  thumbnail: string | null
  price_uah: number | null
  stock: RawStockItem | null
  compatibility: CompatibilityEntry[]
}

function extractUahPrice(variants: RawVariant[]): number | null {
  const price = variants[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')
  return price ? price.amount : null
}

function buildCompatibility(modifications: RawModification[]): CompatibilityEntry[] {
  return modifications.map((modification) => {
    const generation = modification.generation
    const hasYears =
      generation !== null && (generation.year_start !== null || generation.year_end !== null)
    return {
      modification: modification.name,
      engine_code: modification.engine_code,
      generation: generation?.name ?? '',
      generation_years: hasYears
        ? `${generation.year_start ?? ''}–${generation.year_end ?? ''}`
        : null,
      model: generation?.model?.name ?? '',
      make: generation?.model?.make?.name ?? '',
    }
  })
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const id = req.params.id as string

  const fields = [
    '*',
    'stock_item.*',
    'variants.*',
    'variants.price_set.prices.*',
    'vehicle_modifications.*',
    'vehicle_modifications.generation.*',
    'vehicle_modifications.generation.model.*',
    'vehicle_modifications.generation.model.make.*',
  ]

  let result = await query.graph<'product'>({
    entity: 'product',
    fields,
    filters: { handle: id },
  })

  if (result.data.length === 0 && id.startsWith('prod_')) {
    result = await query.graph<'product'>({
      entity: 'product',
      fields,
      filters: { id },
    })
  }

  const product = result.data[0] as unknown as RawProduct | undefined
  if (!product) {
    res.status(404).json({ message: 'Товар не знайдено' })
    return
  }

  const detail: CatalogDetail = {
    id: product.id,
    handle: product.handle,
    title: product.title,
    description: product.description,
    thumbnail: product.thumbnail,
    price_uah: extractUahPrice(product.variants),
    stock: product.stock_item,
    compatibility: buildCompatibility(product.vehicle_modifications ?? []),
  }

  res.json({ item: detail })
}
