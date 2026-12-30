import { model } from '@medusajs/framework/utils'
import { Service } from './service'

export const ServiceBooking = model.define('service_booking', {
  id: model.id().primaryKey(),
  customer_name: model.text(),
  customer_phone: model.text(),
  preferred_date: model.dateTime(),
  // Авто клієнта. nullable: записи, створені до появи цих полів, їх не мають.
  vehicle_make: model.text().nullable(),
  vehicle_model: model.text().nullable(),
  vehicle_year: model.number().nullable(),
  // VIN або код двигуна — що знає клієнт.
  vehicle_vin: model.text().nullable(),
  engine_source: model.enum(['buy-from-us', 'bring-own']).nullable(),
  note: model.text().nullable(),
  status: model.enum(['pending', 'confirmed', 'cancelled']).default('pending'),
  service: model.belongsTo(() => Service, { mappedBy: 'bookings' }),
})
