import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { reindexCatalog } from '../lib/search-index'

export const config = {
  name: 'reindex-search',
  schedule: '*/5 * * * *',
}

// Автоматична переіндексація пошуку (safety net): Meilisearch завжди
// синхронізований зі складом, навіть якщо хтось змінив дані без подій.
export default async function reindexSearch(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  try {
    const count = await reindexCatalog(container)
    logger.info(`Переіндексовано позицій у Meilisearch: ${count}`)
  } catch (error) {
    logger.warn(`Не вдалося переіндексувати пошук: ${(error as Error).message}`)
  }
}
