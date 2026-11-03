import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { INVENTORY_MODULE } from '../../../../../modules/inventory'
import InventoryModuleService from '../../../../../modules/inventory/service'

// Час резервування (хв) — дублює RESERVATION_TTL_MINUTES із packages/shared.
const RESERVATION_TTL_MS = 30 * 60 * 1000

interface LinkedStockItem {
  id: string
  status: 'available' | 'reserved' | 'sold'
}

interface ProductWithStock {
  stock_item?: LinkedStockItem | null
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService
  const handle = req.params.id as string

  const result = await query.graph<'product'>({
    entity: 'product',
    fields: ['id', 'stock_item.*'],
    filters: { handle },
  })

  const product = result.data[0] as unknown as ProductWithStock | undefined
  const stockItem = product?.stock_item

  if (!stockItem) {
    res.status(404).json({ message: 'Товар не знайдено' })
    return
  }

  const reservedUntil = new Date(Date.now() + RESERVATION_TTL_MS)

  // Атомарне резервування: оновлюємо лише якщо статус = available.
  const updated = await inventoryService.updateStockItems({
    selector: { id: stockItem.id, status: 'available' },
    data: { status: 'reserved', reserved_until: reservedUntil },
  })

  if (updated.length === 0) {
    res.status(409).json({ message: 'Позицію вже зарезервовано або продано' })
    return
  }

  res.json({
    reserved: true,
    reserved_until: reservedUntil.toISOString(),
    stock_item_id: stockItem.id,
  })
}
