import { defineLink } from '@medusajs/framework/utils'
import ProductModule from '@medusajs/medusa/product'
import InventoryModule from '../modules/inventory'

// Один товар ↔ один унікальний складський запис (1:1).
export default defineLink(ProductModule.linkable.product, InventoryModule.linkable.stockItem)
