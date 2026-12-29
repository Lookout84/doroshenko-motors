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
  params.set('type', filters.type)
  params.set('sort', filters.sort)
  params.set('page', String(overrides.page ?? filters.page))
  if (overrides.perPage) params.set('perPage', String(overrides.perPage))
  if (overrides.exclude) params.set('exclude', overrides.exclude)
  return params
}
