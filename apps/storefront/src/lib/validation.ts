import { z } from 'zod'

/** Телефон у форматі +380XXXXXXXXX або 0XXXXXXXXX (допускаємо пробіли, дужки, дефіси). */
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s()\-]/g, ''))
  .refine((value) => /^\+?38\d{10}$/.test(value) || /^0\d{9}$/.test(value), {
    message: 'phone',
  })

export const notifySchema = z.object({
  phone: phoneSchema,
})

export type NotifyInput = z.infer<typeof notifySchema>

/** Форма запису на заміну двигуна (крок 5). */
export const bookingSchema = z.object({
  make: z.string().trim().min(1, { message: 'make' }),
  model: z.string().trim().min(1, { message: 'model' }),
  year: z
    .string()
    .trim()
    .regex(/^(19|20)\d{2}$/, { message: 'year' }),
  vin: z.string().trim().min(5, { message: 'vin' }),
  date: z.string().trim().min(1, { message: 'date' }),
  phone: phoneSchema,
  engineSource: z.enum(['buy-from-us', 'bring-own']),
})

export type BookingInput = z.infer<typeof bookingSchema>

export type BookingField = 'make' | 'model' | 'year' | 'vin' | 'date' | 'phone'

const BOOKING_FIELDS: readonly BookingField[] = ['make', 'model', 'year', 'vin', 'date', 'phone']

/** Список полів форми запису, які не пройшли валідацію. */
export function invalidBookingFields(input: unknown): BookingField[] {
  const parsed = bookingSchema.safeParse(input)
  if (parsed.success) return []

  const fields: BookingField[] = []
  for (const issue of parsed.error.issues) {
    const field = issue.message as BookingField
    if (BOOKING_FIELDS.includes(field) && !fields.includes(field)) {
      fields.push(field)
    }
  }
  return fields
}
