import { model } from '@medusajs/framework/utils'
import { VehicleModel } from './vehicle-model'
import { VehicleModification } from './vehicle-modification'

export const VehicleGeneration = model.define('vehicle_generation', {
  id: model.id().primaryKey(),
  name: model.text(),
  year_start: model.number().nullable(),
  year_end: model.number().nullable(),
  model: model.belongsTo(() => VehicleModel, { mappedBy: 'generations' }),
  modifications: model.hasMany(() => VehicleModification, { mappedBy: 'generation' }),
})
