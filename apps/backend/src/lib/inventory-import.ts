import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils'
import type { MedusaContainer } from '@medusajs/framework/types'
import { createProductsWorkflow } from '@medusajs/medusa/core-flows'
import { INVENTORY_MODULE } from '../modules/inventory'
import InventoryModuleService from '../modules/inventory/service'
import { VEHICLE_MODULE } from '../modules/vehicle'
import VehicleModuleService from '../modules/vehicle/service'
import { storeRemoteImages } from './remote-images'

/**
 * Спільна логіка імпорту складу з CSV (CLI-скрипт і адмін-маршрут).
 *
 * Колонки (перший рядок — заголовок, порядок довільний):
 *   inventory_number,type,title,price_uah,condition,donor_make,donor_model,
 *   donor_year,donor_vin,donor_country,engine_code,volume_cc,fuel,power_hp,mileage_km,
 *   warranty_months,gearbox_type,gearbox_code,gears_count,drive_type,
 *   category,oem_numbers,equipment,compat_engine_codes,description,image_urls
 *
 * Примітки:
 *   - type: engine | gearbox | part
 *   - price_uah: ціна в гривнях (ціле число), у базу пишеться в копійках
 *   - fuel: petrol | diesel | hybrid | electric | gas
 *   - gearbox_type: manual | automatic | robot | cvt
 *   - drive_type: fwd | rwd | awd
 *   - oem_numbers, equipment, compat_engine_codes: списки через ';'
 *   - compat_engine_codes: коди двигунів модифікацій, з якими зв'язати товар
 *   - description: опис товару; якщо порожній — береться title
 *   - image_urls: https-адреси фото через ';', перше — головне. Фото копіюються у сховище
 *     Medusa, тому великі файли з фото імпортуйте через CLI, а не адмінку
 */

type StockType = 'engine' | 'gearbox' | 'part'
type Fuel = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'gas'
type GearboxType = 'manual' | 'automatic' | 'robot' | 'cvt'
type DriveType = 'fwd' | 'rwd' | 'awd'

const TYPES: StockType[] = ['engine', 'gearbox', 'part']
const FUELS: Fuel[] = ['petrol', 'diesel', 'hybrid', 'electric', 'gas']
const GEARBOX_TYPES: GearboxType[] = ['manual', 'automatic', 'robot', 'cvt']
const DRIVE_TYPES: DriveType[] = ['fwd', 'rwd', 'awd']

const REQUIRED_COLUMNS = ['inventory_number', 'type', 'title'] as const

export interface InventoryRow {
  inventory_number: string
  type: StockType
  title: string
  price: number
  condition?: string
  donor_make?: string
  donor_model?: string
  donor_year?: number
  donor_vin?: string
  donor_country?: string
  equipment?: string[]
  engine_code?: string
  volume_cc?: number
  fuel?: Fuel
  power_hp?: number
  mileage_km?: number
  warranty_months?: number
  gearbox_type?: GearboxType
  gearbox_code?: string
  gears_count?: number
  drive_type?: DriveType
  category?: string
  oem_numbers?: string[]
  compat_engine_codes: string[]
  description?: string
  image_urls: string[]
}

export interface ImportResult {
  imported: number
  skipped: Array<{ inventory_number: string; reason: string }>
  /** Позиції, які імпортовано, але частину фото завантажити не вдалося. */
  missingImages: Array<{ inventory_number: string; urls: string[] }>
}

export class InventoryImportError extends Error {}

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (char !== '\r') {
      field += char
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function toInt(value: string | undefined): number | undefined {
  const cleaned = clean(value)
  return cleaned ? Number.parseInt(cleaned, 10) : undefined
}

function toList(value: string | undefined): string[] | undefined {
  const cleaned = clean(value)
  if (!cleaned) {
    return undefined
  }
  return cleaned
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
}

function asEnum<T extends string>(value: string | undefined, allowed: T[]): T | undefined {
  const cleaned = clean(value)
  return cleaned && (allowed as string[]).includes(cleaned) ? (cleaned as T) : undefined
}

/**
 * Парсить CSV у рядки складу. Кидає InventoryImportError для структурних проблем
 * (порожній файл, відсутні обов'язкові колонки, невалідний type).
 */
export function parseInventoryCsv(text: string): InventoryRow[] {
  const rows = parseCsv(text)
  if (rows.length < 2) {
    throw new InventoryImportError('CSV порожній або містить лише заголовок')
  }

  const header = rows[0].map((cell) => cell.trim())
  const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column))
  if (missing.length > 0) {
    throw new InventoryImportError(`Відсутні обов'язкові колонки: ${missing.join(', ')}`)
  }

  const dataRows = rows.slice(1).filter((row) => row.some((cell) => cell.trim() !== ''))

  return dataRows.map((values, index) => {
    const get = (column: string): string | undefined => {
      const columnIndex = header.indexOf(column)
      return columnIndex >= 0 ? values[columnIndex] : undefined
    }

    const lineNumber = index + 2
    const inventoryNumber = clean(get('inventory_number'))
    const title = clean(get('title'))
    const type = asEnum(get('type'), TYPES)

    if (!inventoryNumber) {
      throw new InventoryImportError(`Рядок ${lineNumber}: порожній inventory_number`)
    }
    if (!title) {
      throw new InventoryImportError(`Рядок ${lineNumber}: порожній title`)
    }
    if (!type) {
      throw new InventoryImportError(
        `Рядок ${lineNumber}: type має бути одним із ${TYPES.join(' | ')}`
      )
    }

    return {
      inventory_number: inventoryNumber,
      type,
      title,
      price: Math.round((toInt(get('price_uah')) ?? 0) * 100),
      condition: clean(get('condition')),
      donor_make: clean(get('donor_make')),
      donor_model: clean(get('donor_model')),
      donor_year: toInt(get('donor_year')),
      donor_vin: clean(get('donor_vin')),
      donor_country: clean(get('donor_country')),
      equipment: toList(get('equipment')),
      engine_code: clean(get('engine_code')),
      volume_cc: toInt(get('volume_cc')),
      fuel: asEnum(get('fuel'), FUELS),
      power_hp: toInt(get('power_hp')),
      mileage_km: toInt(get('mileage_km')),
      warranty_months: toInt(get('warranty_months')),
      gearbox_type: asEnum(get('gearbox_type'), GEARBOX_TYPES),
      gearbox_code: clean(get('gearbox_code')),
      gears_count: toInt(get('gears_count')),
      drive_type: asEnum(get('drive_type'), DRIVE_TYPES),
      category: clean(get('category')),
      oem_numbers: toList(get('oem_numbers')),
      compat_engine_codes: toList(get('compat_engine_codes')) ?? [],
      description: clean(get('description')),
      image_urls: toList(get('image_urls')) ?? [],
    }
  })
}

/**
 * Створює товари та складські позиції. Позиції з наявним inventory_number
 * пропускаються (ідемпотентність повторного імпорту).
 */
export async function importInventoryRows(
  container: MedusaContainer,
  rows: InventoryRow[]
): Promise<ImportResult> {
  const inventoryService = container.resolve(INVENTORY_MODULE) as InventoryModuleService

  const existing = await inventoryService.listStockItems({}, { take: 10000 })
  const existingNumbers = new Set(existing.map((item) => item.inventory_number))

  const skipped: ImportResult['skipped'] = []
  const queue: InventoryRow[] = []
  const seen = new Set<string>()

  for (const row of rows) {
    if (existingNumbers.has(row.inventory_number)) {
      skipped.push({ inventory_number: row.inventory_number, reason: 'уже існує' })
      continue
    }
    if (seen.has(row.inventory_number)) {
      skipped.push({ inventory_number: row.inventory_number, reason: 'дублікат у файлі' })
      continue
    }
    seen.add(row.inventory_number)
    queue.push(row)
  }

  if (queue.length === 0) {
    return { imported: 0, skipped, missingImages: [] }
  }

  const salesChannelService = container.resolve(Modules.SALES_CHANNEL)
  let [salesChannel] = await salesChannelService.listSalesChannels({ name: 'Default' })
  if (!salesChannel) {
    salesChannel = await salesChannelService.createSalesChannels({ name: 'Default' })
  }

  // Фото завантажуємо до створення товарів, по одній позиції, щоб не тримати все в пам'яті
  const missingImages: ImportResult['missingImages'] = []
  const imagesByNumber = new Map<string, string[]>()
  for (const item of queue) {
    if (item.image_urls.length === 0) continue
    const { urls, failed } = await storeRemoteImages(
      container,
      item.image_urls,
      item.inventory_number.toLowerCase()
    )
    imagesByNumber.set(item.inventory_number, urls)
    if (failed.length > 0) {
      missingImages.push({ inventory_number: item.inventory_number, urls: failed })
    }
  }

  const productsData = queue.map((item) => ({
    title: item.title,
    handle: item.inventory_number.toLowerCase(),
    description: item.description ?? item.title,
    images: (imagesByNumber.get(item.inventory_number) ?? []).map((url) => ({ url })),
    thumbnail: imagesByNumber.get(item.inventory_number)?.[0],
    status: ProductStatus.PUBLISHED,
    options: [{ title: 'Варіант', values: ['Єдиний'] }],
    variants: [
      {
        title: item.title,
        sku: item.inventory_number,
        options: { Варіант: 'Єдиний' },
        prices: [{ currency_code: 'uah', amount: item.price }],
      },
    ],
    sales_channels: [{ id: salesChannel.id }],
  }))

  const { result: products } = await createProductsWorkflow(container).run({
    input: { products: productsData },
  })

  const remoteLink = container.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i]
    const product = products[i]

    const stockItem = await inventoryService.createStockItems({
      inventory_number: item.inventory_number,
      status: 'available',
      type: item.type,
      condition: item.condition,
      donor_make: item.donor_make,
      donor_model: item.donor_model,
      donor_year: item.donor_year,
      donor_vin: item.donor_vin,
      donor_country: item.donor_country,
      equipment: item.equipment,
      engine_code: item.engine_code,
      volume_cc: item.volume_cc,
      fuel: item.fuel,
      power_hp: item.power_hp,
      mileage_km: item.mileage_km,
      warranty_months: item.warranty_months,
      gearbox_type: item.gearbox_type,
      gearbox_code: item.gearbox_code,
      gears_count: item.gears_count,
      drive_type: item.drive_type,
      category: item.category,
      oem_numbers: item.oem_numbers,
    })

    await remoteLink.create({
      [Modules.PRODUCT]: { product_id: product.id },
      [INVENTORY_MODULE]: { stock_item_id: stockItem.id },
    })
  }

  // Сумісність за кодом двигуна (модифікації мають існувати заздалегідь)
  const vehicleService = container.resolve(VEHICLE_MODULE) as VehicleModuleService
  const [modifications] = await vehicleService.listAndCountVehicleModifications({}, { take: 1000 })
  const modificationByEngineCode = new Map<string, string>()
  for (const modification of modifications) {
    if (modification.engine_code) {
      modificationByEngineCode.set(modification.engine_code, modification.id)
    }
  }

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i]
    const product = products[i]
    for (const code of item.compat_engine_codes) {
      const modificationId = modificationByEngineCode.get(code)
      if (!modificationId) {
        continue
      }
      await remoteLink.create({
        [Modules.PRODUCT]: { product_id: product.id },
        [VEHICLE_MODULE]: { vehicle_modification_id: modificationId },
      })
    }
  }

  return { imported: queue.length, skipped, missingImages }
}
