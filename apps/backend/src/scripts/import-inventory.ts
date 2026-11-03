import { ExecArgs } from '@medusajs/framework/types'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils'
import { createProductsWorkflow } from '@medusajs/medusa/core-flows'
import { INVENTORY_MODULE } from '../modules/inventory'
import InventoryModuleService from '../modules/inventory/service'
import { VEHICLE_MODULE } from '../modules/vehicle'
import VehicleModuleService from '../modules/vehicle/service'

/**
 * Імпорт складу з CSV.
 *
 * Використання:
 *   medusa exec ./src/scripts/import-inventory.ts ./inventory.csv
 *
 * Колонки (порядок фіксований, перший рядок — заголовок):
 *   inventory_number,type,title,price_uah,condition,donor_make,donor_model,
 *   donor_year,donor_vin,engine_code,volume_cc,fuel,power_hp,mileage_km,
 *   warranty_months,gearbox_type,gearbox_code,gears_count,drive_type,
 *   category,oem_numbers,compat_engine_codes
 *
 * Примітки:
 *   - type: engine | gearbox | part
 *   - price_uah: ціна в гривнях (ціле число), у базу пишеться в копійках
 *   - fuel: petrol | diesel | hybrid | electric | gas
 *   - gearbox_type: manual | automatic | robot | cvt
 *   - drive_type: fwd | rwd | awd
 *   - oem_numbers, compat_engine_codes: списки через ';'
 *   - compat_engine_codes: коди двигунів модифікацій, з якими зв'язати товар
 */

type Fuel = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'gas'
type GearboxType = 'manual' | 'automatic' | 'robot' | 'cvt'
type DriveType = 'fwd' | 'rwd' | 'awd'

interface Row {
  inventory_number: string
  type: 'engine' | 'gearbox' | 'part'
  title: string
  price: number
  condition?: string
  donor_make?: string
  donor_model?: string
  donor_year?: number
  donor_vin?: string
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
}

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

function mapRow(values: string[], header: string[]): Row {
  const get = (column: string): string | undefined => {
    const index = header.indexOf(column)
    return index >= 0 ? values[index] : undefined
  }

  const type = clean(get('type')) as Row['type']
  const fuel = clean(get('fuel')) as Fuel | undefined
  const gearboxType = clean(get('gearbox_type')) as GearboxType | undefined
  const driveType = clean(get('drive_type')) as DriveType | undefined

  return {
    inventory_number: clean(get('inventory_number'))!,
    type,
    title: clean(get('title'))!,
    price: Math.round((toInt(get('price_uah')) ?? 0) * 100),
    condition: clean(get('condition')),
    donor_make: clean(get('donor_make')),
    donor_model: clean(get('donor_model')),
    donor_year: toInt(get('donor_year')),
    donor_vin: clean(get('donor_vin')),
    engine_code: clean(get('engine_code')),
    volume_cc: toInt(get('volume_cc')),
    fuel,
    power_hp: toInt(get('power_hp')),
    mileage_km: toInt(get('mileage_km')),
    warranty_months: toInt(get('warranty_months')),
    gearbox_type: gearboxType,
    gearbox_code: clean(get('gearbox_code')),
    gears_count: toInt(get('gears_count')),
    drive_type: driveType,
    category: clean(get('category')),
    oem_numbers: toList(get('oem_numbers')),
    compat_engine_codes: toList(get('compat_engine_codes')) ?? [],
  }
}

export default async function importInventory({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const remoteLink = container.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  const filePath = args[0] ?? './inventory.csv'
  const absolutePath = resolve(process.cwd(), filePath)
  const csvText = readFileSync(absolutePath, 'utf-8')

  const rows = parseCsv(csvText)
  if (rows.length < 2) {
    logger.info('CSV порожній або містить лише заголовок')
    return
  }

  const header = rows[0].map((cell) => cell.trim())
  const dataRows = rows.slice(1).filter((row) => row.some((cell) => cell.trim() !== ''))
  const items = dataRows.map((row) => mapRow(row, header))

  // Канал продажів
  const salesChannelService = container.resolve(Modules.SALES_CHANNEL)
  let [salesChannel] = await salesChannelService.listSalesChannels({ name: 'Default' })
  if (!salesChannel) {
    salesChannel = await salesChannelService.createSalesChannels({
      name: 'Default',
    })
  }

  // Товари
  const productsData = items.map((item) => ({
    title: item.title,
    handle: item.inventory_number.toLowerCase(),
    description: item.title,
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

  // Складські записи + зв'язок із товаром
  const inventoryService = container.resolve(INVENTORY_MODULE) as InventoryModuleService
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    const product = products[i]

    const inventoryItem = await inventoryService.createStockItems({
      inventory_number: item.inventory_number,
      status: 'available',
      type: item.type,
      condition: item.condition,
      donor_make: item.donor_make,
      donor_model: item.donor_model,
      donor_year: item.donor_year,
      donor_vin: item.donor_vin,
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
      [INVENTORY_MODULE]: { stock_item_id: inventoryItem.id },
    })
  }

  // Сумісність за кодом двигуна (якщо модифікації вже існують)
  const vehicleService = container.resolve(VEHICLE_MODULE) as VehicleModuleService
  const [modifications] = await vehicleService.listAndCountVehicleModifications({}, { take: 1000 })
  const modificationByEngineCode = new Map<string, string>()
  for (const modification of modifications) {
    if (modification.engine_code) {
      modificationByEngineCode.set(modification.engine_code, modification.id)
    }
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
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

  logger.info(`Імпортовано ${items.length} позицій із ${filePath}`)
}
