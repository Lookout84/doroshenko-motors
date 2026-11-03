export const APP_NAME = 'Doroshenko Motors'

export const DEFAULT_LOCALE = 'uk'
export const SUPPORTED_LOCALES = ['uk'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const CURRENCY_CODE = 'uah'
