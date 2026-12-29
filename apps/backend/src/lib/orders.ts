import type { MedusaContainer } from '@medusajs/framework/types'
import { INVENTORY_MODULE } from '../modules/inventory'
import InventoryModuleService from '../modules/inventory/service'
import { PURCHASE_MODULE } from '../modules/purchase'
import PurchaseModuleService from '../modules/purchase/service'
import {
  createLiqPayPayment,
  isLiqPayConfigured,
  type LiqPayPaymentResult,
} from './payments/liqpay'

/** Скільки часу клієнт має на онлайн-оплату. */
export const PAYMENT_TTL_MS = 60 * 60 * 1000
/** Запас на платіж, розпочатий в останню мить: стільки позиція ще утримується. */
export const PAYMENT_GRACE_MS = 15 * 60 * 1000

export interface OrderItemSnapshot {
  handle: string
  title: string
  price_uah: number
}

interface PayableOrder {
  id: string
  status: string
  total_uah: number
  payment_method: string
  payment_status: string
  payment_expires_at: Date | string | null
}

function services(container: MedusaContainer) {
  return {
    inventory: container.resolve(INVENTORY_MODULE) as InventoryModuleService,
    purchase: container.resolve(PURCHASE_MODULE) as PurchaseModuleService,
  }
}

/** Знімок позицій замовлення (JSON-колонка). */
export function orderItems(order: { items: unknown }): OrderItemSnapshot[] {
  return Array.isArray(order.items) ? (order.items as OrderItemSnapshot[]) : []
}

/** Дані для переходу на LiqPay; null — якщо замовлення зараз не можна оплатити. */
export function paymentFor(order: PayableOrder): LiqPayPaymentResult | null {
  const expiresAt = order.payment_expires_at ? new Date(order.payment_expires_at) : null
  const payable =
    isLiqPayConfigured() &&
    order.payment_method === 'online' &&
    order.status === 'new' &&
    (order.payment_status === 'pending' || order.payment_status === 'failed') &&
    expiresAt !== null &&
    expiresAt.getTime() > Date.now()
  if (!payable) return null

  return createLiqPayPayment({
    orderId: order.id,
    amountKopiyky: order.total_uah,
    description: `Замовлення ${order.id}`,
    resultUrl: `${process.env.STORE_URL ?? 'http://localhost:3001'}/zamovlennya/${order.id}`,
    serverUrl: `${process.env.MEDUSA_BACKEND_URL ?? 'http://localhost:9000'}/payment/liqpay/callback`,
    expiresAt,
  })
}

/** Підтвердження: позиції стають проданими. false — замовлення їх уже не утримує. */
export async function confirmOrder(
  container: MedusaContainer,
  order: { id: string; items: unknown }
): Promise<boolean> {
  const { inventory, purchase } = services(container)
  const sold = await inventory.sellForOrder(order.id)
  if (sold === 0 || sold !== orderItems(order).length) return false
  return purchase.transitionStatus(order.id, ['new', 'attention', 'confirmed'], 'confirmed')
}

/** Скасування: позиції повертаються в продаж. */
export async function cancelOrder(container: MedusaContainer, id: string): Promise<boolean> {
  const { inventory, purchase } = services(container)
  const cancelled = await purchase.transitionStatus(
    id,
    ['new', 'confirmed', 'attention'],
    'cancelled'
  )
  if (cancelled) await inventory.releaseForOrder(id)
  return cancelled
}

/** Оплату отримано. Якщо позиції вже недоступні — замовлення чекає рішення менеджера. */
export async function completePaidOrder(
  container: MedusaContainer,
  order: { id: string; items: unknown },
  reference: string | null
): Promise<'confirmed' | 'attention' | 'ignored'> {
  const { purchase } = services(container)
  // false — платіж уже повернено, запізнілий success ігноруємо
  if (!(await purchase.recordPayment(order.id, 'paid', reference))) return 'ignored'
  if (await confirmOrder(container, order)) return 'confirmed'
  await purchase.transitionStatus(order.id, ['new', 'cancelled'], 'attention')
  return 'attention'
}

/** Прострочені резерви й неоплачені замовлення (виконує job expire-reservations). */
export async function expireReservations(
  container: MedusaContainer
): Promise<{ released: number; cancelled: number }> {
  const { inventory, purchase } = services(container)
  const cancelled = await purchase.cancelUnpaid(new Date(Date.now() - PAYMENT_GRACE_MS))
  const released = await inventory.releaseExpired()
  return { released, cancelled }
}
