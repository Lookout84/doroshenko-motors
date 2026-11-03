import { Module } from '@medusajs/framework/utils'
import InventoryModuleService from './service'

// Назва відрізняється від core-модуля 'inventory' (вбудований Inventory module),
// щоб уникнути конфлікту імен при резолюції через контейнер.
export const INVENTORY_MODULE = 'product_inventory'

export default Module(INVENTORY_MODULE, {
  service: InventoryModuleService,
})
