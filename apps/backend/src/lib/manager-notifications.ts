import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import { orderItems } from './orders'
import { isTelegramConfigured } from './telegram'

export const MANAGER_NOTIFICATION = 'manager.notification'

export interface ManagerNotification {
  text: string
}

/** 12 спроб із паузами 10 с, 20 с, 40 с… — близько шести годин недоступності Telegram. */
const DELIVERY = {
  attempts: 12,
  backoff: { type: 'exponential', delay: 10_000 },
  // У повідомленні є телефон клієнта: у Redis не зберігаємо довше, ніж потрібно
  removeOnComplete: true,
  removeOnFail: true,
}

/**
 * Ставить повідомлення в чергу. Викликати без await: покупець не чекає на сповіщення,
 * а збій черги не скасовує вже збережене замовлення.
 */
export async function notifyManager(container: MedusaContainer, text: string): Promise<void> {
  if (!isTelegramConfigured()) return
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    const data: ManagerNotification = { text }
    await container
      .resolve(Modules.EVENT_BUS)
      .emit({ name: MANAGER_NOTIFICATION, data }, { ...DELIVERY })
  } catch (error) {
    logger.error(`Сповіщення менеджеру не поставлено в чергу: ${(error as Error).message}`)
  }
}

interface NotifiedOrder {
  id: string
  customer_name: string
  customer_phone: string
  note: string | null
  total_uah: number
  items: unknown
  delivery_method: 'pickup' | 'nova_poshta'
  delivery_city: string | null
  delivery_branch: string | null
  payment_method: 'online' | 'manager'
}

interface NotifiedBooking {
  customer_name: string
  customer_phone: string
  preferred_date: Date | string
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_year: number | null
  vehicle_vin: string | null
  engine_source: 'buy-from-us' | 'bring-own' | null
  note: string | null
}

interface NotifiedLead {
  customer_name?: string | null
  customer_phone: string
  product_handle?: string | null
  product_title?: string | null
}

function formatPrice(kopiyky: number): string {
  return `${(kopiyky / 100).toLocaleString('uk-UA')} грн`
}

function adminLink(page: string): string {
  return `${process.env.MEDUSA_BACKEND_URL ?? 'http://localhost:9000'}/app/${page}`
}

function lines(...parts: Array<string | null | false>): string {
  return parts.filter(Boolean).join('\n')
}

function orderDetails(order: NotifiedOrder): string {
  const delivery =
    order.delivery_method === 'pickup'
      ? 'самовивіз'
      : `Нова пошта, ${order.delivery_city}, ${order.delivery_branch}`
  return lines(
    `Клієнт: ${order.customer_name}, ${order.customer_phone}`,
    `Доставка: ${delivery}`,
    ...orderItems(order).map(
      (item) => `• ${item.title} (${item.handle.toUpperCase()}), ${formatPrice(item.price_uah)}`
    ),
    order.note && `Коментар: ${order.note}`,
    `Номер: ${order.id}`,
    adminLink('purchase-orders')
  )
}

export function newOrderText(order: NotifiedOrder): string {
  return lines(
    `НОВЕ ЗАМОВЛЕННЯ, ${formatPrice(order.total_uah)}`,
    order.payment_method === 'online'
      ? 'Оплата: онлайн, ще не оплачено'
      : 'Оплата: через менеджера, зателефонуйте клієнту',
    orderDetails(order)
  )
}

export function paidOrderText(order: NotifiedOrder): string {
  return lines(`ОПЛАЧЕНО, ${formatPrice(order.total_uah)}`, orderDetails(order))
}

export function attentionOrderText(order: NotifiedOrder, reason: string): string {
  return lines(
    `ПОТРІБНЕ РІШЕННЯ, замовлення на ${formatPrice(order.total_uah)}`,
    reason,
    orderDetails(order)
  )
}

export function bookingText(booking: NotifiedBooking, serviceTitle: string): string {
  // Дата без часу зберігається як північ UTC
  const date = new Date(booking.preferred_date).toLocaleDateString('uk-UA', { timeZone: 'UTC' })
  return lines(
    `НОВИЙ ЗАПИС НА ${date}`,
    serviceTitle,
    `Клієнт: ${booking.customer_name}, ${booking.customer_phone}`,
    `Авто: ${booking.vehicle_make} ${booking.vehicle_model}, ${booking.vehicle_year}`,
    `VIN або код двигуна: ${booking.vehicle_vin}`,
    `Двигун: ${booking.engine_source === 'bring-own' ? 'привезе свій' : 'купує в нас'}`,
    booking.note && `Коментар: ${booking.note}`,
    adminLink('service-bookings')
  )
}

export function leadText(lead: NotifiedLead): string {
  return lines(
    lead.product_title ? 'ПОВІДОМИТИ ПРО НАДХОДЖЕННЯ' : 'ЗВОРОТНИЙ ДЗВІНОК',
    `Клієнт: ${lead.customer_name ? `${lead.customer_name}, ` : ''}${lead.customer_phone}`,
    lead.product_title
      ? `Позиція: ${lead.product_title} (${(lead.product_handle ?? '').toUpperCase()})`
      : null,
    adminLink('leads')
  )
}
