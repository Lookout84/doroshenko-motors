export function formatPriceUah(amountKopiyky: number | null): string {
  if (amountKopiyky === null) {
    return 'Ціна за запитом'
  }
  return new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
  }).format(amountKopiyky / 100)
}

/** Підставляє значення у шаблон виду "Пробіг {value} тис. км". */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : String(value)
  })
}

/** Українське відмінювання: 1 позиція, 2 позиції, 5 позицій. */
export type PluralForms = readonly [one: string, few: string, many: string]

export function plural(count: number, forms: PluralForms): string {
  const [one, few, many] = forms
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

/** Ціна в гривнях: 45000 → "45 000 ₴". */
export function formatHryvnia(amount: number): string {
  return `${amount.toLocaleString('uk-UA')} ₴`
}

/** Пробіг у тисячах кілометрів: 182000 → 182. */
export function kmToThousands(km: number): number {
  return Math.round(km / 1000)
}

/** Кількість днів із правильним відмінюванням: 3 → "3 дні". */
export function daysLabel(days: number): string {
  return `${days} ${plural(days, ['день', 'дні', 'днів'])}`
}
