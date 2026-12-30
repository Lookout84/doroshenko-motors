import { MedusaService } from '@medusajs/framework/utils'
import { VehicleGeneration } from './models/vehicle-generation'
import { VehicleMake } from './models/vehicle-make'
import { VehicleModel } from './models/vehicle-model'
import { VehicleModification } from './models/vehicle-modification'

class VehicleModuleService extends MedusaService({
  VehicleMake,
  VehicleModel,
  VehicleGeneration,
  VehicleModification,
}) {}

export default VehicleModuleService
