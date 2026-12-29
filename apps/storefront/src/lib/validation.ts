import { z } from 'zod'

/** Телефон у форматі +380XXXXXXXXX або 0XXXXXXXXX (допускаємо пробіли, дужки, дефіси). */
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s()\-]/g, ''))
  .refine((value) => /^(?:\+?38)?0\d{9}$/.test(value), {
    message: 'phone',
  })

export const notifySchema = z.object({
  phone: phoneSchema,
})

export type NotifyInput = z.infer<typeof notifySchema>

/** Сьогоднішня дата за годинником клієнта у форматі YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/**
 * Форма запису на заміну двигуна. Правила збігаються з валідатором бекенду
 * (store/services/[slug]/book/validators.ts).
 */
export const bookingSchema = z.object({
  name: z.string().trim().min(2, { message: 'name' }),
  make: z.string().trim().min(1, { message: 'make' }),
  model: z.string().trim().min(1, { message: 'model' }),
  year: z
    .string()
    .trim()
    .regex(/^\d{4}$/, { message: 'year' })
    .refine((value) => Number(value) >= 1950 && Number(value) <= new Date().getFullYear() + 1, {
      message: 'year',
    }),
  // Коди двигунів бувають із 3 символів (BKC), тому мінімум саме такий.
  vin: z.string().trim().min(3, { message: 'vin' }),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'date' })
    .refine((value) => value >= todayIso(), { message: 'date' }),
  phone: phoneSchema,
  engineSource: z.enum(['buy-from-us', 'bring-own']),
})

export type BookingInput = z.infer<typeof bookingSchema>

export type BookingField = 'name' | 'make' | 'model' | 'year' | 'vin' | 'date' | 'phone'

const BOOKING_FIELDS: readonly BookingField[] = [
  'name',
  'make',
  'model',
  'year',
  'vin',
  'date',
  'phone',
]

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
