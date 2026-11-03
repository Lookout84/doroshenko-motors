import { MedusaService } from '@medusajs/framework/utils'
import { PurchaseOrder } from './models/purchase-order'

class PurchaseModuleService extends MedusaService({
  PurchaseOrder,
}) {}

export default PurchaseModuleService
