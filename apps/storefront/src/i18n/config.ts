import type { Locale } from '@doroshenko-motors/shared'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '@doroshenko-motors/shared'

export { DEFAULT_LOCALE, SUPPORTED_LOCALES }
export type { Locale }

export function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
}
