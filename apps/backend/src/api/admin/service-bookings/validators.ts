import { z } from '@medusajs/framework/zod'

export const bookingStatuses = ['pending', 'confirmed', 'cancelled'] as const

export const AdminServiceBookingsQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  status: z.enum(bookingStatuses).optional(),
})

export const AdminUpdateServiceBookingStatus = z.object({
  status: z.enum(bookingStatuses),
})
