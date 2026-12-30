import { cn } from '@/lib/cn'
import { uk } from '@/i18n/uk'

export type ProductStatus = 'available' | 'reserved' | 'sold'

const COLORS: Record<ProductStatus, string> = {
  available: 'text-success',
  reserved: 'text-warning',
  sold: 'text-danger',
}

interface StatusBadgeProps {
  status: ProductStatus
  className?: string
}

/** Статус позиції: 13px/600 кольором статусу (без плашки). */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn('text-[13px] font-semibold whitespace-nowrap', COLORS[status], className)}>
      {uk.status[status]}
    </span>
  )
}
