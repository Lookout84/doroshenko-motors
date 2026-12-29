import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { cancelOrder, confirmOrder } from '../../../../../lib/orders'
import { PURCHASE_MODULE } from '../../../../../modules/purchase'
import PurchaseModuleService from '../../../../../modules/purchase/service'
import { AdminUpdatePurchaseOrderStatus } from '../../validators'

/** Підтвердити (позиції → «Продано») або скасувати (позиції → у продаж) замовлення. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminUpdatePurchaseOrderStatus.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: 'Невірний статус' })
    return
  }

  const id = req.params.id as string
  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService
  const [order] = await purchaseService.listPurchaseOrders({ id })
  if (!order) {
    res.status(404).json({ message: 'Замовлення не знайдено' })
    return
  }

  const done =
    parsed.data.status === 'confirmed'
      ? await confirmOrder(req.scope, order)
      : await cancelOrder(req.scope, id)

  if (!done) {
    res.status(409).json({
      message:
        parsed.data.status === 'confirmed'
          ? 'Замовлення вже не утримує своїх позицій, підтвердити його не можна'
          : 'Замовлення вже скасовано',
    })
    return
  }

  res.json({ order: { id, status: parsed.data.status } })
}
