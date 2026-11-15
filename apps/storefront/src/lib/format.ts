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

/** Ціна в гривнях: 45000 → "45 000 ₴". */
export function formatHryvnia(amount: number): string {
  return `${amount.toLocaleString('uk-UA')} ₴`
}

/** Пробіг у тисячах кілометрів: 182000 → 182. */
export function kmToThousands(km: number): number {
  return Math.round(km / 1000)
}
