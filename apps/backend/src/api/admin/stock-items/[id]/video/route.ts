import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { INVENTORY_MODULE } from '../../../../../modules/inventory'
import InventoryModuleService from '../../../../../modules/inventory/service'
import { AdminUpdateStockItemVideo } from '../../validators'

/** Відео запуску позиції. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminUpdateStockItemVideo.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: 'Вкажіть посилання, що починається з https://' })
    return
  }

  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService
  const updated = await inventoryService.updateStockItems({
    selector: { id: req.params.id as string },
    data: { video_url: parsed.data.video_url },
  })
  if (updated.length === 0) {
    res.status(404).json({ message: 'Позицію не знайдено' })
    return
  }

  res.json({ video_url: parsed.data.video_url })
}
