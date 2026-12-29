import { buildQuery, type CatalogFilters } from '@/lib/filters'

interface CatalogParamsOverrides {
  perPage?: number
  page?: number
  exclude?: string
}

/** Перетворює фільтри сторінки у query-параметри Medusa /store/catalog. */
export function toCatalogParams(
  filters: CatalogFilters,
  overrides: CatalogParamsOverrides = {}
): URLSearchParams {
  const params = new URLSearchParams(buildQuery(filters).replace(/^\?/, ''))
  // Клієнт може не знати, у якому розділі його код, тому за кодом шукаємо всюди
  if (filters.code) params.delete('type')
  else params.set('type', filters.type)
  params.delete('vin')
  params.set('sort', filters.sort)
  params.set('page', String(overrides.page ?? filters.page))
  if (overrides.perPage) params.set('perPage', String(overrides.perPage))
  if (overrides.exclude) params.set('exclude', overrides.exclude)
  return params
}
