import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import {
  attentionOrderText,
  notifyManager,
  paidOrderText,
} from '../../../../lib/manager-notifications'
import { completePaidOrder } from '../../../../lib/orders'
import {
  isLiqPayConfigured,
  liqPayOutcome,
  parseLiqPayCallback,
  verifyLiqPaySignature,
  type LiqPayCallbackPayload,
} from '../../../../lib/payments/liqpay'
import { PURCHASE_MODULE } from '../../../../modules/purchase'
import PurchaseModuleService from '../../../../modules/purchase/service'

// Публічний callback LiqPay (server-to-server), без авторизації Medusa.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const body = (req.body ?? {}) as { data?: unknown; signature?: unknown }
  const data = typeof body.data === 'string' ? body.data : ''
  const signature = typeof body.signature === 'string' ? body.signature : ''

  // Без ключів підпис рахувався б із порожнім секретом, тобто його міг би підробити будь-хто
  if (!isLiqPayConfigured() || !data || !verifyLiqPaySignature(data, signature)) {
    res.status(400).send('Invalid signature')
    return
  }

  let payload: LiqPayCallbackPayload
  try {
    payload = parseLiqPayCallback(data)
  } catch {
    res.status(400).send('Invalid data')
    return
  }

  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService
  const [order] = await purchaseService.listPurchaseOrders({ id: String(payload.order_id) })
  if (!order) {
    logger.warn(`LiqPay: невідоме замовлення ${payload.order_id}`)
    res.status(404).send('Unknown order')
    return
  }

  const outcome = liqPayOutcome(payload.status)
  const reference = payload.payment_id === undefined ? null : String(payload.payment_id)

  if (outcome === 'paid') {
    const amountMatches =
      payload.currency === 'UAH' && Math.round(Number(payload.amount) * 100) === order.total_uah
    if (!amountMatches) {
      logger.error(
        `LiqPay: сума ${payload.amount} ${payload.currency} не збігається із замовленням ${order.id}`
      )
      const changed = await purchaseService.transitionStatus(
        order.id,
        ['new', 'cancelled'],
        'attention'
      )
      if (changed) {
        const reason = `LiqPay повідомив про оплату ${payload.amount} ${payload.currency}, сума не збігається`
        void notifyManager(req.scope, attentionOrderText(order, reason))
      }
    } else {
      const result = await completePaidOrder(req.scope, order, reference)
      if (result === 'attention') {
        logger.error(`LiqPay: замовлення ${order.id} оплачено, але його позиції вже недоступні`)
      }
      // LiqPay повторює callback: про вже оброблену оплату вдруге не сповіщаємо
      const alreadyHandled = order.payment_status === 'paid' && order.status === result
      if (result !== 'ignored' && !alreadyHandled) {
        const text =
          result === 'confirmed'
            ? paidOrderText(order)
            : attentionOrderText(order, 'Гроші надійшли, але позиції вже недоступні')
        void notifyManager(req.scope, text)
      }
    }
  } else if (outcome !== 'pending') {
    await purchaseService.recordPayment(order.id, outcome, reference)
  }

  res.status(200).send('OK')
}
