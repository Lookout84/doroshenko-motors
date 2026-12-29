import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { INVENTORY_MODULE } from '../../../../../modules/inventory'
import InventoryModuleService from '../../../../../modules/inventory/service'

// Час резервування (хв) — дублює RESERVATION_TTL_MINUTES із packages/shared.
const RESERVATION_TTL_MS = 30 * 60 * 1000

interface ProductWithStock {
  stock_item?: { id: string } | null
}

async function findStockItemId(req: MedusaRequest): Promise<string | null> {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const result = await query.graph<'product'>({
    entity: 'product',
    fields: ['id', 'stock_item.id'],
    filters: { handle: req.params.id as string },
  })
  const product = result.data[0] as unknown as ProductWithStock | undefined
  return product?.stock_item?.id ?? null
}

/** Резервує позицію на 30 хв. Токен потрібен для замовлення або зняття резерву. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const stockItemId = await findStockItemId(req)
  if (!stockItemId) {
    res.status(404).json({ message: 'Товар не знайдено' })
    return
  }

  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService
  const reservation = await inventoryService.reserveStockItem(stockItemId, RESERVATION_TTL_MS)
  if (!reservation) {
    res.status(409).json({ message: 'Позицію вже зарезервовано або продано' })
    return
  }

  res.json({
    token: reservation.token,
    reserved_until: reservation.reservedUntil.toISOString(),
  })
}

/** Знімає резерв; потрібен заголовок x-reservation-token з токеном покупця. */
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const token = req.headers['x-reservation-token']
  const stockItemId = await findStockItemId(req)
  if (!stockItemId || typeof token !== 'string') {
    res.status(404).json({ message: 'Резерв не знайдено' })
    return
  }

  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService
  const released = await inventoryService.releaseReservation(stockItemId, token)
  res.json({ released })
}
