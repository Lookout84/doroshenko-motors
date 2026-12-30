/** Марки за WMI (перші символи VIN). slug збігається зі slug марки в каталозі. */
const WMI: ReadonlyArray<{ slug: string; name: string; prefixes: readonly string[] }> = [
  { slug: 'audi', name: 'Audi', prefixes: ['WAU', 'WA1', 'WUA', 'TRU'] },
  {
    slug: 'volkswagen',
    name: 'Volkswagen',
    prefixes: ['WVW', 'WVG', 'WV1', 'WV2', 'WV3', '3VW', '1VW'],
  },
  { slug: 'skoda', name: 'Skoda', prefixes: ['TMB'] },
  { slug: 'seat', name: 'Seat', prefixes: ['VSS'] },
  { slug: 'porsche', name: 'Porsche', prefixes: ['WP0', 'WP1'] },
  { slug: 'bmw', name: 'BMW', prefixes: ['WBA', 'WBS', 'WBX', 'WBY', '5UX', '4US'] },
  { slug: 'mini', name: 'Mini', prefixes: ['WMW'] },
  {
    slug: 'mercedes-benz',
    name: 'Mercedes-Benz',
    prefixes: ['WDB', 'WDC', 'WDD', 'WDF', 'W1K', 'W1N', 'W1V', '4JG'],
  },
  { slug: 'opel', name: 'Opel', prefixes: ['W0L', 'W0V'] },
  { slug: 'ford', name: 'Ford', prefixes: ['WF0', '1FA', '1FM', '3FA'] },
  // Lexus перед Toyota: його коди теж починаються з JT
  { slug: 'lexus', name: 'Lexus', prefixes: ['JTH', 'JTJ'] },
  { slug: 'toyota', name: 'Toyota', prefixes: ['JT', 'SB1', 'VNK', 'NMT', '4T1', '5TD'] },
  { slug: 'renault', name: 'Renault', prefixes: ['VF1'] },
  { slug: 'dacia', name: 'Dacia', prefixes: ['UU1'] },
  { slug: 'peugeot', name: 'Peugeot', prefixes: ['VF3'] },
  { slug: 'citroen', name: 'Citroen', prefixes: ['VF7'] },
  { slug: 'fiat', name: 'Fiat', prefixes: ['ZFA'] },
  { slug: 'volvo', name: 'Volvo', prefixes: ['YV1', 'YV4'] },
  { slug: 'mazda', name: 'Mazda', prefixes: ['JMZ', 'JM1'] },
  { slug: 'honda', name: 'Honda', prefixes: ['JHM', 'SHH', 'SHS', '1HG', '2HG'] },
  { slug: 'nissan', name: 'Nissan', prefixes: ['JN1', 'JN8', 'SJN', '1N4', '5N1'] },
  { slug: 'hyundai', name: 'Hyundai', prefixes: ['KMH', 'TMA', 'NLH'] },
  { slug: 'kia', name: 'Kia', prefixes: ['KNA', 'KND', 'KNE', 'U5Y'] },
  { slug: 'mitsubishi', name: 'Mitsubishi', prefixes: ['JMB', 'JA3', 'JA4'] },
  { slug: 'subaru', name: 'Subaru', prefixes: ['JF1', 'JF2'] },
  { slug: 'suzuki', name: 'Suzuki', prefixes: ['JSA', 'TSM'] },
  { slug: 'land-rover', name: 'Land Rover', prefixes: ['SAL'] },
  { slug: 'jaguar', name: 'Jaguar', prefixes: ['SAJ'] },
]

/** VIN без пробілів і дефісів; null — якщо це не 17 допустимих символів (I, O, Q у VIN немає). */
export function normalizeVin(value: string): string | null {
  const vin = value.replace(/[\s-]/g, '').toUpperCase()
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin) ? vin : null
}

/**
 * Марка за VIN. Модель і двигун з VIN без баз виробників не визначити,
 * тому точну сумісність підтверджує менеджер.
 */
export function makeFromVin(vin: string): { slug: string; name: string } | null {
  const match = WMI.find((entry) => entry.prefixes.some((prefix) => vin.startsWith(prefix)))
  return match ? { slug: match.slug, name: match.name } : null
}
