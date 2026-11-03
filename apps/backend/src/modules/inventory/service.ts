import { MedusaService } from '@medusajs/framework/utils'
import { StockItem } from './models/stock-item'

class InventoryModuleService extends MedusaService({
  StockItem,
}) {}

export default InventoryModuleService
