import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys, generateEntityId } from '@medusajs/framework/utils'
import { getDeliveryPrice } from '../../../lib/delivery'
import { newOrderText, notifyManager } from '../../../lib/manager-notifications'
import { PAYMENT_GRACE_MS, PAYMENT_TTL_MS, paymentFor } from '../../../lib/orders'
import { isLiqPayConfigured } from '../../../lib/payments/liqpay'
import { extractUahPrice } from '../../../lib/store-catalog'
import { INVENTORY_MODULE } from '../../../modules/inventory'
import InventoryModuleService, { HoldConflictError } from '../../../modules/inventory/service'
import { PURCHASE_MODULE } from '../../../modules/purchase'
import PurchaseModuleService from '../../../modules/purchase/service'
import { StoreCreateOrder } from './validators'

interface RawProduct {
  title: string
  handle: string
  variants?: Array<{
    id: string
    price_set?: { prices?: Array<{ amount: number; currency_code: string }> }
  }>
  stock_item?: { id: string } | null
}

interface ResolvedItem {
  handle: string
  title: string
  price: number
  stockItemId: string
  token: string
}

/**
 * Створює замовлення з позицій, зарезервованих цим покупцем (потрібні токени резерву).
 * Позиції лише утримуються: проданими вони стають після оплати або підтвердження менеджером.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = StoreCreateOrder.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      message: 'Перевірте дані замовлення',
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
    return
  }
  const input = parsed.data

  const online = input.payment_method === 'online'
  if (online && !isLiqPayConfigured()) {
    res.status(400).json({ message: 'Онлайн-оплата зараз недоступна' })
    return
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph<'product'>({
    entity: 'product',
    fields: ['title', 'handle', 'variants.id', 'variants.price_set.prices.*', 'stock_item.id'],
    filters: { handle: input.items.map((item) => item.handle) },
  })
  const products = new Map(
    (data as unknown as RawProduct[]).map((product) => [product.handle, product])
  )

  const resolved: ResolvedItem[] = []
  for (const { handle, token } of input.items) {
    const product = products.get(handle)
    const price = extractUahPrice(product?.variants)
    if (!product?.stock_item || price === null || price <= 0) {
      res.status(409).json({ message: 'Позицію зараз не можна замовити', handle })
      return
    }
    resolved.push({
      handle,
      title: product.title,
      price,
      stockItemId: product.stock_item.id,
      token,
    })
  }

  const inventoryService = req.scope.resolve(INVENTORY_MODULE) as InventoryModuleService
  const purchaseService = req.scope.resolve(PURCHASE_MODULE) as PurchaseModuleService

  const orderId = generateEntityId()
  const paymentExpiresAt = online ? new Date(Date.now() + PAYMENT_TTL_MS) : null
  const heldUntil = paymentExpiresAt
    ? new Date(paymentExpiresAt.getTime() + PAYMENT_GRACE_MS)
    : null

  try {
    await inventoryService.holdForOrder(orderId, resolved, heldUntil)
  } catch (error) {
    if (!(error instanceof HoldConflictError)) throw error
    const conflict = resolved.find((item) => item.stockItemId === error.stockItemId)
    res.status(409).json({
      message: 'Резерв позиції сплив. Зарезервуйте її знову.',
      handle: conflict?.handle,
    })
    return
  }

  const deliveryCost = getDeliveryPrice(input.delivery.method)
  try {
    const order = await purchaseService.createPurchaseOrders({
      id: orderId,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      note: input.note || null,
      total_uah: resolved.reduce((sum, item) => sum + item.price, 0) + deliveryCost,
      delivery_method: input.delivery.method,
      delivery_city: input.delivery.method === 'nova_poshta' ? input.delivery.city : null,
      delivery_branch: input.delivery.method === 'nova_poshta' ? input.delivery.branch : null,
      delivery_cost_uah: deliveryCost,
      payment_method: input.payment_method,
      payment_expires_at: paymentExpiresAt,
      items: resolved.map(({ handle, title, price }) => ({
        handle,
        title,
        price_uah: price,
      })) as unknown as Record<string, unknown>,
    })
    void notifyManager(req.scope, newOrderText(order))
    res.status(201).json({ order: { id: order.id }, payment: paymentFor(order) })
  } catch (error) {
    // Замовлення не збереглося — позиції не мають зависнути
    await inventoryService.releaseForOrder(orderId)
    throw error
  }
}
