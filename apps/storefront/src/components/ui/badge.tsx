import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeVariant = 'ink' | 'accent' | 'danger' | 'muted'

const VARIANTS: Record<BadgeVariant, string> = {
  ink: 'bg-ink text-white',
  accent: 'bg-accent text-ink',
  danger: 'bg-danger text-white',
  muted: 'bg-placeholder text-ink',
}

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

/** Дрібна плашка макета: 12px/600, padding 4×8, радіус 3. */
export function Badge({ children, variant = 'ink', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[3px] px-2 py-1 text-[12px] font-semibold whitespace-nowrap',
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
