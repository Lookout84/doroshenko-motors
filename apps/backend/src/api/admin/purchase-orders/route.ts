import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { PURCHASE_MODULE } from '../../../modules/purchase'
import PurchaseModuleService from '../../../modules/purchase/service'
import { AdminPurchaseOrdersQuery } from './validators'

function asString(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return undefined
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminPurchaseOrdersQuery.safeParse({
    limit: asString(req.query.limit),
    offset: asString(req.query.offset),
  })

  if (!parsed.success) {
    res.status(400).json({ message: 'Невірні параметри пагінації' })
    return
  }

  const take = parsed.data.limit ?? 50
  const skip = parsed.data.offset ?? 0

  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService

  const [orders, count] = await purchaseService.listAndCountPurchaseOrders(
    {},
    { take, skip, order: { created_at: 'DESC' } }
  )

  res.json({ orders, count })
}
