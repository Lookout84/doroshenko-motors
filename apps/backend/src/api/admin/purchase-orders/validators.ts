import { z } from '@medusajs/framework/zod'

export const AdminPurchaseOrdersQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  payment_status: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
  status: z.enum(['new', 'confirmed', 'attention', 'cancelled']).optional(),
})

export const AdminUpdatePurchaseOrderStatus = z.object({
  status: z.enum(['confirmed', 'cancelled']),
})
