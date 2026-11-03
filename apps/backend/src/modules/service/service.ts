import { MedusaService } from '@medusajs/framework/utils'
import { Service } from './models/service'

class ServiceModuleService extends MedusaService({
  Service,
}) {}

export default ServiceModuleService
