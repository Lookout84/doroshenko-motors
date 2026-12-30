// Генерація CSV. BOM на початку — щоб Excel коректно відкривав UTF-8 (кирилиця).
export type CsvCell = string | number | null | undefined

function escapeCell(value: CsvCell): string {
  if (value === null || value === undefined) {
    return ''
  }
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(rows: CsvCell[][]): string {
  const body = rows.map((row) => row.map(escapeCell).join(',')).join('\r\n')
  return `\uFEFF${body}\r\n`
}

// Ціна з копійок у гривні для експорту (round-trip з імпортом).
export function kopiykyToHryvnia(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return ''
  }
  return (amount / 100).toFixed(2)
}
