export const APP_NAME = 'Doroshenko Motors'

export const DEFAULT_LOCALE = 'uk'
export const SUPPORTED_LOCALES = ['uk'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const CURRENCY_CODE = 'uah'

export const RESERVATION_TTL_MINUTES = 30

export const INVENTORY_STATUSES = ['available', 'reserved', 'sold'] as const
export type InventoryStatus = (typeof INVENTORY_STATUSES)[number]

export const PRODUCT_TYPES = ['engine', 'gearbox', 'part'] as const
export type ProductType = (typeof PRODUCT_TYPES)[number]
