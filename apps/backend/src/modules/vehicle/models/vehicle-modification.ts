import { model } from '@medusajs/framework/utils'
import { VehicleGeneration } from './vehicle-generation'

export const VehicleModification = model.define('vehicle_modification', {
  id: model.id().primaryKey(),
  name: model.text(),
  engine_code: model.text().nullable(),
  generation: model.belongsTo(() => VehicleGeneration, { mappedBy: 'modifications' }),
})
