import { model } from '@medusajs/framework/utils'

export const PurchaseOrder = model.define('purchase_order', {
  id: model.id().primaryKey(),
  customer_name: model.text(),
  customer_phone: model.text(),
  note: model.text().nullable(),
  // new — очікує оплати/менеджера; attention — гроші надійшли, але потрібне рішення менеджера.
  status: model.enum(['new', 'confirmed', 'attention', 'cancelled']).default('new'),
  // Сума замовлення, UAH, у копійках.
  total_uah: model.number(),
  // Знімок позицій замовлення: [{ handle, title, price_uah }].
  items: model.json(),
  // Доставка
  delivery_method: model.enum(['pickup', 'nova_poshta']).default('pickup'),
  delivery_city: model.text().nullable(),
  delivery_branch: model.text().nullable(),
  delivery_cost_uah: model.number().default(0),
  // Оплата
  payment_method: model.enum(['online', 'manager']).default('manager'),
  payment_status: model.enum(['pending', 'paid', 'failed', 'refunded']).default('pending'),
  // До якого часу LiqPay приймає онлайн-оплату.
  payment_expires_at: model.dateTime().nullable(),
  payment_provider: model.text().nullable(),
  payment_reference: model.text().nullable(),
  paid_at: model.dateTime().nullable(),
})
