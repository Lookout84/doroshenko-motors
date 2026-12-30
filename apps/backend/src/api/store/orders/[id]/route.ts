import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { orderItems, paymentFor } from '../../../../lib/orders'
import { PURCHASE_MODULE } from '../../../../modules/purchase'
import PurchaseModuleService from '../../../../modules/purchase/service'

/** Стан замовлення для сторінки результату. Персональних даних не повертаємо. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService
  const [order] = await purchaseService.listPurchaseOrders({ id: req.params.id as string })
  if (!order) {
    res.status(404).json({ message: 'Замовлення не знайдено' })
    return
  }

  res.json({
    order: {
      id: order.id,
      status: order.status,
      items: orderItems(order),
      total_uah: order.total_uah,
      delivery_method: order.delivery_method,
      delivery_cost_uah: order.delivery_cost_uah,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      payment_expires_at: order.payment_expires_at,
    },
    payment: paymentFor(order),
  })
}
