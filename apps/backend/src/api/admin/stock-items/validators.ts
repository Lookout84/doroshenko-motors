import { z } from '@medusajs/framework/zod'

export const stockItemStatuses = ['available', 'reserved', 'sold'] as const
export const stockItemTypes = ['engine', 'gearbox', 'part'] as const

export const AdminStockItemsQuery = z.object({
  status: z.enum(stockItemStatuses).optional(),
  type: z.enum(stockItemTypes).optional(),
  q: z.string().optional(),
  handle: z.string().optional(),
})

export const AdminUpdateStockItemStatus = z.object({
  status: z.enum(stockItemStatuses),
})
