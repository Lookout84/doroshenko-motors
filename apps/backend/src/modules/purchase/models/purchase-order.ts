import { model } from '@medusajs/framework/utils'

export const PurchaseOrder = model.define('purchase_order', {
  id: model.id().primaryKey(),
  customer_name: model.text(),
  customer_phone: model.text(),
  note: model.text().nullable(),
  // Сума замовлення, UAH, у копійках.
  total_uah: model.number(),
  // Знімок позицій замовлення: [{ handle, title, price_uah }].
  items: model.json(),
})
