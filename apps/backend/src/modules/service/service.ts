import { MedusaService } from '@medusajs/framework/utils'
import { Service } from './models/service'
import { ServiceBooking } from './models/service-booking'

class ServiceModuleService extends MedusaService({
  Service,
  ServiceBooking,
}) {}

export default ServiceModuleService
