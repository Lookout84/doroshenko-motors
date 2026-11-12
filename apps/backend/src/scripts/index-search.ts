import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { reindexCatalog } from '../lib/search-index'

// Індексація каталогу в Meilisearch. Запускати вручну після seed / import:inventory.
export default async function indexSearch({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const count = await reindexCatalog(container)
  logger.info(`Проіндексовано позицій у Meilisearch: ${count}`)
}
