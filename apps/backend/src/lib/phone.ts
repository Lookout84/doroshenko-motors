import { z } from '@medusajs/framework/zod'

/** Приводить український номер до вигляду +380XXXXXXXXX. */
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .refine((value) => /^(?:\+?38)?0\d{9}$/.test(value), { message: 'Некоректний телефон' })
  .transform((value) => `+38${value.slice(-10)}`)
