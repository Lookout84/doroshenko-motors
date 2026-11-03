import { model } from '@medusajs/framework/utils'
import { Service } from './service'

export const ServiceBooking = model.define('service_booking', {
  id: model.id().primaryKey(),
  customer_name: model.text(),
  customer_phone: model.text(),
  preferred_date: model.dateTime(),
  note: model.text().nullable(),
  status: model.enum(['pending', 'confirmed', 'cancelled']).default('pending'),
  service: model.belongsTo(() => Service, { mappedBy: 'bookings' }),
})
