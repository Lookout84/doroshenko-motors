import { uk } from '@/i18n/uk'

export interface SpecRow {
  label: string
  value: string
}

/** Таблиця характеристик: рядки з верхньою межею, значення праворуч. */
export function SpecTable({ rows }: { rows: SpecRow[] }) {
  return (
    <dl className="mt-4 border-t border-line">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline justify-between gap-6 border-b border-line py-3 text-[15px]"
        >
          <dt className="text-muted">{row.label}</dt>
          <dd className="text-right font-medium text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Другий блок: донор і комплектація. */
export function DonorBlock({
  car,
  vin,
  country,
  equipment,
}: {
  car: string
  vin: string
  country: string
  equipment: string[]
}) {
  return (
    <div>
      <dl className="mt-4 space-y-2 text-[15px]">
        <div className="flex gap-2">
          <dt className="text-muted">{uk.product.donorCar}:</dt>
          <dd className="font-medium text-ink">{car}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted">{uk.product.donorVin}:</dt>
          <dd className="font-medium text-ink">{vin}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted">{uk.product.donorCountry}:</dt>
          <dd className="font-medium text-ink">{country}</dd>
        </div>
      </dl>

      <p className="mt-5 text-[15px] font-semibold text-ink">{uk.product.equipmentTitle}</p>
      <ul className="mt-2 space-y-1.5">
        {equipment.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-muted">
            <span aria-hidden="true" className="text-accent">
              •
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
