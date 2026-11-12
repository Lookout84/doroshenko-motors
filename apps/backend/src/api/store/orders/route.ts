import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { getDeliveryPrice, isDeliveryMethod } from '../../../lib/delivery'
import { createLiqPayPayment, isLiqPayConfigured } from '../../../lib/payments/liqpay'
import { INVENTORY_MODULE } from '../../../modules/inventory'
import InventoryModuleService from '../../../modules/inventory/service'
import { PURCHASE_MODULE } from '../../../modules/purchase'
import PurchaseModuleService from '../../../modules/purchase/service'

interface OrderBody {
  customer_name?: unknown
  customer_phone?: unknown
  note?: unknown
  items?: unknown
  delivery?: unknown
}

interface OrderItemInput {
  handle?: unknown
}

interface DeliveryInput {
  method?: unknown
  city?: unknown
  branch?: unknown
}

interface RawPrice {
  amount: number
  currency_code: string
}

interface RawVariant {
  price_set?: { prices?: RawPrice[] }
}

interface RawProduct {
  id: string
  title: string
  handle: string
  variants?: RawVariant[]
  stock_item?: RawStockItem
}

interface RawStockItem {
  id: string
  status: 'available' | 'reserved' | 'sold'
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body ?? {}) as OrderBody

  const customerName = typeof body.customer_name === 'string' ? body.customer_name.trim() : ''
  const customerPhone = typeof body.customer_phone === 'string' ? body.customer_phone.trim() : ''
  const note =
    typeof body.note === 'string' && body.note.trim() !== '' ? body.note.trim() : undefined

  const rawItems = Array.isArray(body.items) ? (body.items as OrderItemInput[]) : []
  const handles = rawItems
    .map((item) => (typeof item.handle === 'string' ? item.handle : ''))
    .filter(Boolean)

  if (!customerName || !customerPhone || handles.length === 0) {
    res.status(400).json({ message: 'Заповніть ім’я, телефон і додайте товари' })
    return
  }

  // Доставка
  const delivery = (body.delivery ?? {}) as DeliveryInput
  const deliveryMethod = isDeliveryMethod(delivery.method) ? delivery.method : 'pickup'
  const deliveryCity =
    typeof delivery.city === 'string' && delivery.city.trim() !== '' ? delivery.city.trim() : null
  const deliveryBranch =
    typeof delivery.branch === 'string' && delivery.branch.trim() !== ''
      ? delivery.branch.trim()
      : null

  if (deliveryMethod === 'nova_poshta' && (!deliveryCity || !deliveryBranch)) {
    res.status(400).json({ message: 'Для доставки Новою поштою вкажіть місто та відділення' })
    return
  }

  const deliveryCostUah = getDeliveryPrice(deliveryMethod)

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService

  // 1. Валідація: кожна позиція має бути зарезервована
  const resolved: Array<{ handle: string; title: string; price: number; stockItemId: string }> = []

  for (const handle of handles) {
    const result = await query.graph<'product'>({
      entity: 'product',
      fields: ['id', 'title', 'handle', 'variants.price_set.prices.*', 'stock_item.*'],
      filters: { handle },
    })

    const product = result.data[0] as unknown as RawProduct | undefined
    const stockItem = product?.stock_item as RawStockItem | undefined

    if (!product || !stockItem) {
      res.status(404).json({ message: `Товар ${handle} не знайдено` })
      return
    }

    if (stockItem.status !== 'reserved') {
      res.status(409).json({ message: `Товар ${handle} не зарезервовано (можливо, резерв сплив)` })
      return
    }

    const price =
      product.variants?.[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')?.amount ?? 0

    resolved.push({ handle, title: product.title, price, stockItemId: stockItem.id })
  }

  // 2. Перехід reserved → sold (атомарно)
  for (const item of resolved) {
    await inventoryService.updateStockItems({
      selector: { id: item.stockItemId, status: 'reserved' },
      data: { status: 'sold', reserved_until: null },
    })
  }

  // 3. Запис замовлення
  const itemsTotalUah = resolved.reduce((sum, item) => sum + item.price, 0)
  const totalUah = itemsTotalUah + deliveryCostUah
  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService

  const order = await purchaseService.createPurchaseOrders({
    customer_name: customerName,
    customer_phone: customerPhone,
    note,
    total_uah: totalUah,
    delivery_method: deliveryMethod,
    delivery_city: deliveryCity,
    delivery_branch: deliveryBranch,
    delivery_cost_uah: deliveryCostUah,
    payment_status: 'pending',
    items: resolved.map((item) => ({
      handle: item.handle,
      title: item.title,
      price_uah: item.price,
    })) as unknown as Record<string, unknown>,
  })

  // Оплата LiqPay (якщо сконфігуровано ключі)
  const payment = isLiqPayConfigured()
    ? createLiqPayPayment({
        orderId: order.id,
        amountKopiyky: totalUah,
        description: `Замовлення ${order.id}`,
        resultUrl: `${process.env.STORE_URL ?? 'http://localhost:3001'}/uk/order/result?order_id=${order.id}`,
        serverUrl: `${process.env.MEDUSA_BACKEND_URL ?? 'http://localhost:9000'}/payment/liqpay/callback`,
      })
    : null

  res.status(201).json({
    order: {
      id: order.id,
      total_uah: order.total_uah,
      payment_status: order.payment_status,
      delivery_method: order.delivery_method,
      delivery_city: order.delivery_city,
      delivery_branch: order.delivery_branch,
      delivery_cost_uah: order.delivery_cost_uah,
      customer_name: order.customer_name,
    },
    ...(payment ? { payment } : {}),
  })
}
