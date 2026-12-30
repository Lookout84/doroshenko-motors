import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  importInventoryRows,
  InventoryImportError,
  parseInventoryCsv,
} from '../lib/inventory-import'

/**
 * Імпорт складу з CSV через CLI.
 *
 * Використання:
 *   medusa exec ./src/scripts/import-inventory.ts ./inventory.csv
 *
 * Формат колонок описано в src/lib/inventory-import.ts.
 */
export default async function importInventory({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  const filePath = args[0] ?? './inventory.csv'
  const absolutePath = resolve(process.cwd(), filePath)

  let rows
  try {
    rows = parseInventoryCsv(readFileSync(absolutePath, 'utf-8'))
  } catch (error) {
    if (error instanceof InventoryImportError) {
      logger.error(error.message)
      return
    }
    throw error
  }

  const result = await importInventoryRows(container, rows)

  for (const skip of result.skipped) {
    logger.warn(`Пропущено ${skip.inventory_number}: ${skip.reason}`)
  }
  for (const missing of result.missingImages) {
    logger.warn(`${missing.inventory_number}: не завантажено фото: ${missing.urls.join(', ')}`)
  }
  logger.info(`Імпортовано ${result.imported} позицій із ${filePath}`)
}
