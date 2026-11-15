import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface ContainerProps {
  children: ReactNode
  className?: string
}

/** Контейнер макета: max-width 1240px, відступи 32px (mobile 16px). */
export function Container({ children, className }: ContainerProps) {
  return (
    <div className={cn('mx-auto w-full max-w-[1240px] px-4 md:px-8', className)}>{children}</div>
  )
}
