import { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils'
import { createProductsWorkflow } from '@medusajs/medusa/core-flows'
import { INVENTORY_MODULE } from '../modules/inventory'
import InventoryModuleService from '../modules/inventory/service'
import { SERVICE_MODULE } from '../modules/service'
import ServiceModuleService from '../modules/service/service'
import { VEHICLE_MODULE } from '../modules/vehicle'
import VehicleModuleService from '../modules/vehicle/service'

type Fuel = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'gas'
type GearboxType = 'manual' | 'automatic' | 'robot' | 'cvt'
type DriveType = 'fwd' | 'rwd' | 'awd'

type ModificationData = { name: string; engine_code?: string }
type GenerationData = {
  name: string
  year_start?: number
  year_end?: number
  modifications: ModificationData[]
}
type ModelData = { name: string; generations: GenerationData[] }
type VehicleData = { name: string; models: ModelData[] }

type ItemData = {
  title: string
  inventory_number: string
  type: 'engine' | 'gearbox' | 'part'
  price: number // UAH, у копійках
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
  video_url?: string
  gearbox_type?: GearboxType
  gearbox_code?: string
  gears_count?: number
  drive_type?: DriveType
  category?: string
  oem_numbers?: string[]
  compat_engine_codes: string[]
}

type ServiceData = {
  title: string
  slug: string
  description?: string
  price_from: number
  duration_hours: number
}

const VEHICLES: VehicleData[] = [
  {
    name: 'Volkswagen',
    models: [
      {
        name: 'Passat',
        generations: [
          {
            name: 'B7',
            year_start: 2010,
            year_end: 2014,
            modifications: [
              { name: '1.6 TDI', engine_code: 'CAYC' },
              { name: '2.0 TDI', engine_code: 'CFFB' },
              { name: '1.4 TSI', engine_code: 'CAXA' },
            ],
          },
        ],
      },
      {
        name: 'Golf',
        generations: [
          {
            name: 'Mk6',
            year_start: 2008,
            year_end: 2012,
            modifications: [
              { name: '1.6 TDI', engine_code: 'CAYC' },
              { name: '1.4 TSI', engine_code: 'CAXA' },
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Audi',
    models: [
      {
        name: 'A4',
        generations: [
          {
            name: 'B8',
            year_start: 2007,
            year_end: 2015,
            modifications: [
              { name: '2.0 TFSI', engine_code: 'CDNC' },
              { name: '2.0 TDI', engine_code: 'CAGA' },
            ],
          },
        ],
      },
      {
        name: 'A6',
        generations: [
          {
            name: 'C7',
            year_start: 2011,
            year_end: 2018,
            modifications: [{ name: '3.0 TDI', engine_code: 'CDUC' }],
          },
        ],
      },
    ],
  },
  {
    name: 'BMW',
    models: [
      {
        name: '3 Series',
        generations: [
          {
            name: 'E90',
            year_start: 2005,
            year_end: 2011,
            modifications: [{ name: '320d', engine_code: 'N47D20' }],
          },
        ],
      },
      {
        name: '5 Series',
        generations: [
          {
            name: 'F10',
            year_start: 2010,
            year_end: 2016,
            modifications: [{ name: '520d', engine_code: 'N47D20' }],
          },
        ],
      },
    ],
  },
  {
    name: 'Mercedes-Benz',
    models: [
      {
        name: 'E-Class',
        generations: [
          {
            name: 'W212',
            year_start: 2009,
            year_end: 2016,
            modifications: [{ name: 'E220 CDI', engine_code: 'OM651' }],
          },
        ],
      },
    ],
  },
  {
    name: 'Skoda',
    models: [
      {
        name: 'Octavia',
        generations: [
          {
            name: 'A5',
            year_start: 2004,
            year_end: 2013,
            modifications: [
              { name: '1.9 TDI', engine_code: 'BKC' },
              { name: '1.6 MPI', engine_code: 'BSE' },
            ],
          },
          {
            name: 'A7',
            year_start: 2013,
            year_end: 2020,
            modifications: [{ name: '1.4 TSI', engine_code: 'CHPA' }],
          },
        ],
      },
      {
        name: 'Superb',
        generations: [
          {
            name: 'B6',
            year_start: 2008,
            year_end: 2015,
            modifications: [{ name: '2.0 TDI', engine_code: 'CFGB' }],
          },
        ],
      },
    ],
  },
  {
    name: 'Toyota',
    models: [
      {
        name: 'Camry',
        generations: [
          {
            name: 'XV50',
            year_start: 2011,
            year_end: 2017,
            modifications: [{ name: '2.5', engine_code: '2AR-FE' }],
          },
        ],
      },
    ],
  },
]

const EQUIPMENT: Record<'engine' | 'gearbox' | 'part', string[]> = {
  engine: [
    'Двигун у зборі',
    'Навісне обладнання: впускний і випускний колектори, ТНВД, форсунки',
    'Гарантійний талон',
    'Відео запуску й фото перед відправкою',
  ],
  gearbox: ['КПП у зборі', 'Без помилок по діагностиці', 'Гарантійний талон'],
  part: ['Перевірена деталь', 'Гарантійний талон'],
}

const ITEMS: ItemData[] = [
  {
    title: 'Двигун 1.6 TDI (CAYC)',
    inventory_number: 'ENG-0001',
    type: 'engine',
    price: 3_500_000,
    condition: 'Перевірений, з гарантією',
    donor_make: 'Volkswagen',
    donor_model: 'Passat',
    donor_year: 2012,
    engine_code: 'CAYC',
    volume_cc: 1598,
    fuel: 'diesel',
    power_hp: 105,
    mileage_km: 182_000,
    warranty_months: 3,
    video_url: 'https://example.com/engine-cayc.mp4',
    compat_engine_codes: ['CAYC'],
  },
  {
    title: 'Двигун 2.0 TDI (CFFB)',
    inventory_number: 'ENG-0002',
    type: 'engine',
    price: 4_200_000,
    condition: 'Перевірений, з гарантією',
    donor_make: 'Volkswagen',
    donor_model: 'Passat',
    donor_year: 2013,
    engine_code: 'CFFB',
    volume_cc: 1968,
    fuel: 'diesel',
    power_hp: 140,
    mileage_km: 220_000,
    warranty_months: 3,
    compat_engine_codes: ['CFFB'],
  },
  {
    title: 'Двигун 2.0 TFSI (CDNC)',
    inventory_number: 'ENG-0003',
    type: 'engine',
    price: 5_500_000,
    condition: 'Перевірений, з гарантією',
    donor_make: 'Audi',
    donor_model: 'A4',
    donor_year: 2012,
    engine_code: 'CDNC',
    volume_cc: 1984,
    fuel: 'petrol',
    power_hp: 211,
    mileage_km: 195_000,
    warranty_months: 3,
    compat_engine_codes: ['CDNC'],
  },
  {
    title: 'Двигун 1.9 TDI (BKC)',
    inventory_number: 'ENG-0004',
    type: 'engine',
    price: 2_800_000,
    condition: 'Перевірений, з гарантією',
    donor_make: 'Skoda',
    donor_model: 'Octavia',
    donor_year: 2008,
    engine_code: 'BKC',
    volume_cc: 1896,
    fuel: 'diesel',
    power_hp: 105,
    mileage_km: 300_000,
    warranty_months: 1,
    compat_engine_codes: ['BKC'],
  },
  {
    title: 'Двигун 3.0 TDI (CDUC)',
    inventory_number: 'ENG-0005',
    type: 'engine',
    price: 7_800_000,
    condition: 'Перевірений, з гарантією',
    donor_make: 'Audi',
    donor_model: 'A6',
    donor_year: 2014,
    engine_code: 'CDUC',
    volume_cc: 2967,
    fuel: 'diesel',
    power_hp: 245,
    mileage_km: 175_000,
    warranty_months: 6,
    compat_engine_codes: ['CDUC'],
  },
  {
    title: 'КПП МКПП 02Q (6-ст.)',
    inventory_number: 'GBX-0001',
    type: 'gearbox',
    price: 1_200_000,
    condition: 'Перевірена',
    donor_make: 'Volkswagen',
    donor_model: 'Golf',
    donor_year: 2010,
    gearbox_type: 'manual',
    gearbox_code: '02Q',
    gears_count: 6,
    drive_type: 'fwd',
    mileage_km: 190_000,
    compat_engine_codes: ['CAXA'],
  },
  {
    title: 'КПП АКПП 09G (6-ст.)',
    inventory_number: 'GBX-0002',
    type: 'gearbox',
    price: 1_500_000,
    condition: 'Перевірена',
    donor_make: 'Volkswagen',
    donor_model: 'Passat',
    donor_year: 2012,
    gearbox_type: 'automatic',
    gearbox_code: '09G',
    gears_count: 6,
    drive_type: 'fwd',
    mileage_km: 200_000,
    compat_engine_codes: ['CAYC', 'CFFB'],
  },
  {
    title: 'КПП DSG DQ200 (7-ст.)',
    inventory_number: 'GBX-0003',
    type: 'gearbox',
    price: 1_700_000,
    condition: 'Перевірена',
    donor_make: 'Skoda',
    donor_model: 'Octavia',
    donor_year: 2015,
    gearbox_type: 'robot',
    gearbox_code: 'DQ200',
    gears_count: 7,
    drive_type: 'fwd',
    mileage_km: 160_000,
    compat_engine_codes: ['CHPA'],
  },
  {
    title: 'КПП CVT (Toyota Camry)',
    inventory_number: 'GBX-0004',
    type: 'gearbox',
    price: 1_900_000,
    condition: 'Перевірена',
    donor_make: 'Toyota',
    donor_model: 'Camry',
    donor_year: 2013,
    gearbox_type: 'cvt',
    gearbox_code: 'K112',
    drive_type: 'fwd',
    mileage_km: 150_000,
    compat_engine_codes: ['2AR-FE'],
  },
  {
    title: 'Турбокомпресор 03L145702',
    inventory_number: 'PRT-0001',
    type: 'part',
    price: 800_000,
    condition: 'Робочий',
    donor_make: 'Volkswagen',
    donor_model: 'Passat',
    donor_year: 2013,
    category: 'Турбіна',
    oem_numbers: ['03L145702'],
    compat_engine_codes: ['CFFB'],
  },
  {
    title: 'ГБЦ 1.9 TDI (038103351)',
    inventory_number: 'PRT-0002',
    type: 'part',
    price: 950_000,
    condition: 'Робоча',
    donor_make: 'Skoda',
    donor_model: 'Octavia',
    donor_year: 2008,
    category: 'ГБЦ',
    oem_numbers: ['038103351'],
    compat_engine_codes: ['BKC'],
  },
]

const SERVICES: ServiceData[] = [
  {
    title: 'Заміна двигуна',
    slug: 'zamena-dvyguna',
    description: 'Заміна двигуна під ключ з гарантією на роботи.',
    price_from: 400_000,
    duration_hours: 16,
  },
  {
    title: 'Заміна двигуна + діагностика',
    slug: 'zamena-dvyguna-diagnostyka',
    description: 'Заміна двигуна з повною комп’ютерною діагностикою.',
    price_from: 550_000,
    duration_hours: 20,
  },
]

export default async function seed({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const remoteLink = container.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  // 1. Канал продажів за замовчуванням
  const salesChannelService = container.resolve(Modules.SALES_CHANNEL)
  let [salesChannel] = await salesChannelService.listSalesChannels({ name: 'Default' })
  if (!salesChannel) {
    salesChannel = await salesChannelService.createSalesChannels({
      name: 'Default',
    })
  }

  // 2. Регіон (Україна, UAH)
  const regionService = container.resolve(Modules.REGION)
  let [region] = await regionService.listRegions({ currency_code: 'uah' })
  if (!region) {
    region = await regionService.createRegions({
      name: 'Ukraine',
      currency_code: 'uah',
      countries: ['ua'],
    })
  }

  // 3. Дефолти магазину
  const storeService = container.resolve(Modules.STORE)
  const [store] = await storeService.listStores()
  await storeService.updateStores(store.id, {
    default_sales_channel_id: salesChannel.id,
    default_region_id: region.id,
  })

  // 4. Марки → моделі → покоління → модифікації
  const vehicleService = container.resolve(VEHICLE_MODULE) as VehicleModuleService
  const modificationByEngineCode: Record<string, string> = {}
  for (const makeData of VEHICLES) {
    const make = await vehicleService.createVehicleMakes({ name: makeData.name })
    for (const modelData of makeData.models) {
      const model = await vehicleService.createVehicleModels({
        name: modelData.name,
        make_id: make.id,
      })
      for (const genData of modelData.generations) {
        const generation = await vehicleService.createVehicleGenerations({
          name: genData.name,
          year_start: genData.year_start,
          year_end: genData.year_end,
          model_id: model.id,
        })
        for (const modData of genData.modifications) {
          const modification = await vehicleService.createVehicleModifications({
            name: modData.name,
            engine_code: modData.engine_code,
            generation_id: generation.id,
          })
          if (modData.engine_code) {
            modificationByEngineCode[modData.engine_code] = modification.id
          }
        }
      }
    }
  }

  // 5. Товари (Product) з ціною та варіантом
  const productsData = ITEMS.map((item) => ({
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

  // 6. Складські записи (inventory) + зв'язок 1:1 із товаром
  const inventoryService = container.resolve(INVENTORY_MODULE) as InventoryModuleService
  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i]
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
      donor_country: item.donor_country ?? 'Німеччина',
      equipment: item.equipment ?? EQUIPMENT[item.type],
      engine_code: item.engine_code,
      volume_cc: item.volume_cc,
      fuel: item.fuel,
      power_hp: item.power_hp,
      mileage_km: item.mileage_km,
      warranty_months: item.warranty_months,
      video_url: item.video_url,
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

  // 7. Сумісність: товар ↔ модифікація
  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i]
    const product = products[i]
    for (const code of item.compat_engine_codes) {
      const modificationId = modificationByEngineCode[code]
      if (!modificationId) {
        continue
      }
      await remoteLink.create({
        [Modules.PRODUCT]: { product_id: product.id },
        [VEHICLE_MODULE]: { vehicle_modification_id: modificationId },
      })
    }
  }

  // 8. Послуги заміни двигуна
  const serviceService = container.resolve(SERVICE_MODULE) as ServiceModuleService
  for (const serviceData of SERVICES) {
    await serviceService.createServices(serviceData)
  }

  logger.info(
    `Seed завершено: ${VEHICLES.length} марок, ${ITEMS.length} товарів, ${SERVICES.length} послуг`
  )
}
