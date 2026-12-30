import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { INVENTORY_MODULE } from '../../../../../modules/inventory'
import InventoryModuleService from '../../../../../modules/inventory/service'
import { AdminUpdateStockItemStatus } from '../../validators'

const RESERVATION_TTL_MS = 30 * 60 * 1000

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminUpdateStockItemStatus.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: 'Невірний статус' })
    return
  }

  const status = parsed.data.status
  const id = req.params.id as string
  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService

  const updated = await inventoryService.setStatusManually(
    id,
    status,
    status === 'reserved' ? new Date(Date.now() + RESERVATION_TTL_MS) : null
  )
  const [item] = await inventoryService.listStockItems({ id })

  if (!item) {
    res.status(404).json({ message: 'Позицію не знайдено' })
    return
  }
  if (!updated) {
    res.status(409).json({
      message:
        'Позиція належить замовленню. Підтвердьте або скасуйте його на сторінці «Замовлення».',
    })
    return
  }

  res.json({ item })
}
