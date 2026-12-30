import { model } from '@medusajs/framework/utils'
import { VehicleGeneration } from './vehicle-generation'
import { VehicleMake } from './vehicle-make'

export const VehicleModel = model.define('vehicle_model', {
  id: model.id().primaryKey(),
  name: model.text(),
  make: model.belongsTo(() => VehicleMake, { mappedBy: 'models' }),
  generations: model.hasMany(() => VehicleGeneration, { mappedBy: 'model' }),
})
