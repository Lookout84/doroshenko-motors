import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface SectionProps {
  children: ReactNode
  className?: string
  id?: string
  /** Вертикальні відступи: desktop 72–88px, mobile ≈ 55%. */
  spacing?: 'default' | 'large' | 'none'
  as?: 'section' | 'div'
}

const SPACING: Record<NonNullable<SectionProps['spacing']>, string> = {
  default: 'py-11 md:py-20',
  large: 'py-12 md:py-22',
  none: '',
}

export function Section({
  children,
  className,
  id,
  spacing = 'default',
  as = 'section',
}: SectionProps) {
  const Tag = as
  return (
    <Tag id={id} className={cn(SPACING[spacing], className)}>
      {children}
    </Tag>
  )
}
