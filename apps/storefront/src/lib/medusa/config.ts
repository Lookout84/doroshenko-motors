/** Спільна конфігурація звернень до Medusa Store API (сервер і клієнт). */
export const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? 'http://localhost:9000'
export const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? ''

export const STORE_HEADERS: Record<string, string> = PUBLISHABLE_KEY
  ? { 'x-publishable-api-key': PUBLISHABLE_KEY }
  : {}

export function storeUrl(path: string, params?: URLSearchParams): string {
  const query = params?.toString()
  return `${BACKEND_URL}${path}${query ? `?${query}` : ''}`
}
