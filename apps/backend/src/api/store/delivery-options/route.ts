import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SHIPPING_OPTIONS } from '../../../lib/delivery'

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  res.json({ options: SHIPPING_OPTIONS })
}
