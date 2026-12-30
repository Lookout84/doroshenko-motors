import { z } from '@medusajs/framework/zod'
import { phoneSchema } from '../../../lib/phone'

const deliverySchema = z.discriminatedUnion('method', [
  z.object({ method: z.literal('pickup') }),
  z.object({
    method: z.literal('nova_poshta'),
    city: z.string().trim().min(1, { message: 'Вкажіть місто' }).max(100),
    branch: z.string().trim().min(1, { message: 'Вкажіть відділення' }).max(200),
  }),
])

export const StoreCreateOrder = z.object({
  customer_name: z.string().trim().min(2, { message: 'Вкажіть ім’я' }).max(100),
  customer_phone: phoneSchema,
  note: z.string().trim().max(1000).optional(),
  items: z
    .array(z.object({ handle: z.string().min(1).max(200), token: z.string().min(1).max(100) }))
    .min(1, { message: 'Кошик порожній' })
    .max(20)
    .refine((items) => new Set(items.map((item) => item.handle)).size === items.length, {
      message: 'Позиції повторюються',
    }),
  delivery: deliverySchema,
  payment_method: z.enum(['online', 'manager']),
})
