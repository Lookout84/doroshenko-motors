import { model } from '@medusajs/framework/utils'
import { ServiceBooking } from './service-booking'

export const Service = model.define('engine_service', {
  id: model.id().primaryKey(),
  title: model.text(),
  slug: model.text().unique(),
  description: model.text().nullable(),
  // Ціна «від», UAH, у копійках (minor units), як прийнято в Medusa.
  price_from: model.number(),
  duration_hours: model.number(),
  is_active: model.boolean().default(true),
  bookings: model.hasMany(() => ServiceBooking, { mappedBy: 'service' }),
})
