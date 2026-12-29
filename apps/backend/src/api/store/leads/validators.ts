import { z } from '@medusajs/framework/zod'
import { phoneSchema } from '../../../lib/phone'

export const StoreCreateLead = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('callback'),
    customer_name: z.string().trim().max(100).optional(),
    customer_phone: phoneSchema,
  }),
  z.object({
    type: z.literal('restock'),
    customer_phone: phoneSchema,
    product_handle: z.string().min(1).max(200),
  }),
])
