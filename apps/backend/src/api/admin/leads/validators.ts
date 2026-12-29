import { z } from '@medusajs/framework/zod'

export const leadStatuses = ['new', 'done'] as const

export const AdminLeadsQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  status: z.enum(leadStatuses).optional(),
})

export const AdminUpdateLeadStatus = z.object({
  status: z.enum(leadStatuses),
})
