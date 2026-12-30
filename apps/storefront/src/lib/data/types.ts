export type ProductType = 'engine' | 'gearbox' | 'part'
export type ProductStatus = 'available' | 'reserved' | 'sold'
export type Fuel = 'diesel' | 'petrol' | 'hybrid' | 'gas' | 'electric'
export type DriveType = 'fwd' | 'rwd' | 'awd'
export type GearboxType = 'manual' | 'automatic' | 'robot' | 'cvt'

export interface Donor {
  make: string
  model: string
  year: number
  vin: string
  country: string
}

export interface GearboxInfo {
  type: GearboxType
  gears: number
  drive: DriveType
}

/**
 * Позиція каталогу. Інтерфейс навмисно плоский: пізніше його реалізує
 * адаптер над Medusa, а компоненти не зміняться.
 */
export interface Product {
  id: string
  handle: string
  /** Остання частина адреси /dviguny/[make]/[slug], унікальна для кожної позиції. */
  slug: string
  type: ProductType
  status: ProductStatus
  /** Slug марки для чистого шляху /dviguny/[make]/[slug]. */
  makeSlug: string
  makeName: string
  engineCode: string
  volumeCc: number
  fuel: Fuel | null
  powerHp: number | null
  mileageKm: number
  priceUah: number
  hasVideo: boolean
  /** YouTube або пряме посилання на файл. */
  videoUrl: string | null
  /** Фото з адмінки, головне — перше. */
  images: string[]
  /** Опис із Medusa; null — блок «Опис» не показуємо. */
  description: string | null
  inventoryNumber: string
  condition: string
  year: number
  donor: Donor
  equipment: string[]
  gearbox?: GearboxInfo
  partCategory?: string
  /** Дата продажу — показується на сторінці позиції зі статусом sold. */
  soldAt?: string
}
