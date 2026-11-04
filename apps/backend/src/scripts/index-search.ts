import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { syncSearchIndex, toSearchDocuments, type CatalogRow } from '../lib/search'

// Індексація каталогу в Meilisearch. Запускати після seed / import:inventory.
export default async function indexSearch({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const result = await query.graph<'stock_item'>({
    entity: 'stock_item',
    fields: ['*', 'product.handle', 'product.title', 'product.variants.price_set.prices.*'],
    filters: {},
  })

  const rows = result.data as unknown as CatalogRow[]
  const documents = toSearchDocuments(rows)

  await syncSearchIndex(documents)
  logger.info(`Проіндексовано позицій у Meilisearch: ${documents.length}`)
}
