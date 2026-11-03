import { Module } from '@medusajs/framework/utils'
import PurchaseModuleService from './service'

// Назва відрізняється від core-модуля 'order' (Medusa Order), щоб уникнути конфлікту.
export const PURCHASE_MODULE = 'purchase'

export default Module(PURCHASE_MODULE, {
  service: PurchaseModuleService,
})
