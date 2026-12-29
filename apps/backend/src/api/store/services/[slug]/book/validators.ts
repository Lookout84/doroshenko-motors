import { z } from '@medusajs/framework/zod'

export const engineSources = ['buy-from-us', 'bring-own'] as const

const MIN_VEHICLE_YEAR = 1950

/** Приводить український номер до вигляду +380XXXXXXXXX. */
const phone = z
  .string()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .refine((value) => /^(?:\+?38)?0\d{9}$/.test(value), { message: 'Некоректний телефон' })
  .transform((value) => `+38${value.slice(-10)}`)

/** Дата YYYY-MM-DD, не раніше сьогодні (за UTC, щоб не відхилити «сьогодні» за Києвом). */
const preferredDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Некоректна дата' })
  .refine(
    (value) => {
      const date = new Date(value)
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    },
    { message: 'Некоректна дата' }
  )
  .refine((value) => value >= new Date().toISOString().slice(0, 10), {
    message: 'Дата вже минула',
  })

export const StoreCreateServiceBooking = z.object({
  customer_name: z.string().trim().min(2, { message: 'Вкажіть ім’я' }).max(100),
  customer_phone: phone,
  preferred_date: preferredDate,
  vehicle_make: z.string().trim().min(1, { message: 'Вкажіть марку авто' }).max(100),
  vehicle_model: z.string().trim().min(1, { message: 'Вкажіть модель' }).max(100),
  vehicle_year: z
    .number()
    .int()
    .min(MIN_VEHICLE_YEAR, { message: 'Некоректний рік випуску' })
    .refine((value) => value <= new Date().getFullYear() + 1, {
      message: 'Некоректний рік випуску',
    }),
  // Коди двигунів бувають із 3 символів (BKC), тому мінімум саме такий.
  vehicle_vin: z.string().trim().min(3, { message: 'Вкажіть VIN або код двигуна' }).max(40),
  engine_source: z.enum(engineSources),
  note: z.string().trim().max(1000).optional(),
})
