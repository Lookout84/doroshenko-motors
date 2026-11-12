import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { kopiykyToHryvnia, toCsv, type CsvCell } from '../../../../lib/csv'
import { PURCHASE_MODULE } from '../../../../modules/purchase'
import PurchaseModuleService from '../../../../modules/purchase/service'

interface OrderItemSnapshot {
  handle: string
  title: string
  price_uah: number
}

const HEADER: CsvCell[] = [
  'created_at',
  'order_id',
  'customer_name',
  'customer_phone',
  'total_uah',
  'delivery_method',
  'delivery_city',
  'delivery_branch',
  'delivery_cost_uah',
  'payment_status',
  'payment_provider',
  'payment_reference',
  'paid_at',
  'items',
  'note',
]

// Експорт замовлень. Суми — у гривнях; items — назви позицій через ';'.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService

  const [orders] = await purchaseService.listAndCountPurchaseOrders(
    {},
    { take: 1000, order: { created_at: 'DESC' } }
  )

  const rows: CsvCell[][] = [HEADER]
  for (const order of orders) {
    const items = Array.isArray(order.items) ? (order.items as OrderItemSnapshot[]) : []

    rows.push([
      order.created_at ? new Date(order.created_at).toISOString() : '',
      order.id,
      order.customer_name,
      order.customer_phone,
      kopiykyToHryvnia(order.total_uah),
      order.delivery_method,
      order.delivery_city ?? '',
      order.delivery_branch ?? '',
      kopiykyToHryvnia(order.delivery_cost_uah),
      order.payment_status,
      order.payment_provider ?? '',
      order.payment_reference ?? '',
      order.paid_at ? new Date(order.paid_at).toISOString() : '',
      items.map((item) => item.title).join(';'),
      order.note ?? '',
    ])
  }

  const date = new Date().toISOString().slice(0, 10)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="purchase-orders-${date}.csv"`)
  res.send(toCsv(rows))
}
