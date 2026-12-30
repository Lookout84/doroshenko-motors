import { model } from '@medusajs/framework/utils'

/** Звернення з сайту: зворотний дзвінок або очікування схожої позиції. */
export const Lead = model.define('lead', {
  id: model.id().primaryKey(),
  type: model.enum(['callback', 'restock']),
  customer_name: model.text().nullable(),
  customer_phone: model.text(),
  // Знімок позиції, зі сторінки якої надійшло звернення
  product_handle: model.text().nullable(),
  product_title: model.text().nullable(),
  status: model.enum(['new', 'done']).default('new'),
})
