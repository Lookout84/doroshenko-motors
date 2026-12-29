import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SHIPPING_OPTIONS } from '../../../lib/delivery'
import { isLiqPayConfigured } from '../../../lib/payments/liqpay'

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  res.json({ options: SHIPPING_OPTIONS, online_payment: isLiqPayConfigured() })
}
