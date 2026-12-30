import { model } from '@medusajs/framework/utils'
import { VehicleModel } from './vehicle-model'

export const VehicleMake = model.define('vehicle_make', {
  id: model.id().primaryKey(),
  name: model.text(),
  models: model.hasMany(() => VehicleModel, { mappedBy: 'make' }),
})
