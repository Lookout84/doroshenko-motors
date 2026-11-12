import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { parseLiqPayCallback, verifyLiqPaySignature } from '../../../../lib/payments/liqpay'
import { PURCHASE_MODULE } from '../../../../modules/purchase'
import PurchaseModuleService from '../../../../modules/purchase/service'

// Публічний callback LiqPay (server-to-server), без авторизації Medusa.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body ?? {}) as { data?: unknown; signature?: unknown }
  const data = typeof body.data === 'string' ? body.data : ''
  const signature = typeof body.signature === 'string' ? body.signature : ''

  if (!data || !signature || !verifyLiqPaySignature(data, signature)) {
    res.status(400).send('Invalid signature')
    return
  }

  let payload
  try {
    payload = parseLiqPayCallback(data)
  } catch {
    res.status(400).send('Invalid data')
    return
  }

  const paid = payload.status === 'success' || payload.status === 'sandbox'
  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService

  await purchaseService.updatePurchaseOrders({
    selector: { id: payload.order_id },
    data: {
      payment_status: paid ? 'paid' : 'failed',
      payment_provider: 'liqpay',
      payment_reference: payload.payment_id ?? null,
      paid_at: paid ? new Date() : null,
    },
  })

  res.status(200).send('OK')
}
