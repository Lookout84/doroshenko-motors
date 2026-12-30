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
    payment_status: asString(req.query.payment_status),
    status: asString(req.query.status),
  })

  if (!parsed.success) {
    res.status(400).json({ message: 'Невірні параметри фільтрації' })
    return
  }

  const take = parsed.data.limit ?? 50
  const skip = parsed.data.offset ?? 0
  const { payment_status, status } = parsed.data
  const filters = {
    ...(payment_status ? { payment_status } : {}),
    ...(status ? { status } : {}),
  }

  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService

  const [orders, count] = await purchaseService.listAndCountPurchaseOrders(filters, {
    take,
    skip,
    order: { created_at: 'DESC' },
  })

  res.json({ orders, count })
}
