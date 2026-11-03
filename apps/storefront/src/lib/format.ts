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
