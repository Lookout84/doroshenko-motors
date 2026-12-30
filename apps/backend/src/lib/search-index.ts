import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { MedusaContainer } from '@medusajs/framework/types'
import { syncSearchIndex, toSearchDocuments, type CatalogRow } from './search'

// Повна переіндексація каталогу в Meilisearch. Використовується job-ом,
// admin-маршрутом і CLI-скриптом. Повертає кількість проіндексованих позицій.
export async function reindexCatalog(container: MedusaContainer): Promise<number> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const result = await query.graph<'stock_item'>({
    entity: 'stock_item',
    fields: ['*', 'product.handle', 'product.title', 'product.variants.price_set.prices.*'],
    filters: {},
  })

  const rows = result.data as unknown as CatalogRow[]
  await syncSearchIndex(toSearchDocuments(rows))
  return rows.length
}
