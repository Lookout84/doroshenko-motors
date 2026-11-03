import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { INVENTORY_MODULE } from '../modules/inventory'
import InventoryModuleService from '../modules/inventory/service'

export const config = {
  name: 'expire-reservations',
  schedule: '*/5 * * * *',
}

export default async function expireReservations(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const inventoryService = container.resolve(INVENTORY_MODULE) as InventoryModuleService

  const items = await inventoryService.listStockItems({
    status: 'reserved',
    reserved_until: { $lte: new Date() },
  })

  for (const item of items) {
    await inventoryService.updateStockItems({
      id: item.id,
      status: 'available',
      reserved_until: null,
    })
  }

  if (items.length > 0) {
    logger.info(`Знято ${items.length} прострочених резервувань`)
  }
}
