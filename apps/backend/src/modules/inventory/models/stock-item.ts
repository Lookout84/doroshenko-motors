import { model } from '@medusajs/framework/utils'

export const StockItem = model.define('stock_item', {
  id: model.id().primaryKey(),
  inventory_number: model.text().unique(),
  status: model.enum(['available', 'reserved', 'sold']).default('available'),
  reserved_until: model.dateTime().nullable(),
  // SHA-256 токена резерву: сам токен має лише покупець, який зарезервував позицію.
  reservation_token_hash: model.text().nullable(),
  // Замовлення, яке утримує або викупило позицію.
  order_id: model.text().nullable(),
  type: model.enum(['engine', 'gearbox', 'part']),
  condition: model.text().nullable(),
  // Донор
  donor_make: model.text().nullable(),
  donor_model: model.text().nullable(),
  donor_year: model.number().nullable(),
  donor_vin: model.text().nullable(),
  donor_country: model.text().nullable(),
  equipment: model.array().nullable(),
  sold_at: model.dateTime().nullable(),
  // Engine
  engine_code: model.text().nullable(),
  volume_cc: model.number().nullable(),
  fuel: model.enum(['petrol', 'diesel', 'hybrid', 'electric', 'gas']).nullable(),
  power_hp: model.number().nullable(),
  mileage_km: model.number().nullable(),
  warranty_months: model.number().nullable(),
  video_url: model.text().nullable(),
  // Gearbox
  gearbox_type: model.enum(['manual', 'automatic', 'robot', 'cvt']).nullable(),
  gearbox_code: model.text().nullable(),
  gears_count: model.number().nullable(),
  drive_type: model.enum(['fwd', 'rwd', 'awd']).nullable(),
  // Part
  category: model.text().nullable(),
  oem_numbers: model.array().nullable(),
})
