import { defineLink } from '@medusajs/framework/utils'
import ProductModule from '@medusajs/medusa/product'
import VehicleModule from '../modules/vehicle'

// Сумісність: товар ↔ модифікація авто (many-to-many).
export default defineLink(
  { linkable: ProductModule.linkable.product, isList: true },
  { linkable: VehicleModule.linkable.vehicleModification, isList: true }
)
