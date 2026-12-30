import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'accent' | 'ink' | 'outline' | 'outline-light' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-btn font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50'

const VARIANTS: Record<ButtonVariant, string> = {
  // Помаранчева кнопка: текст завжди ink (вимога контрасту)
  accent: 'bg-accent text-ink hover:bg-[#ff6f3c]',
  ink: 'bg-ink text-white hover:bg-ink-2',
  outline: 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-white',
  'outline-light': 'border border-[#4a5057] bg-transparent text-white hover:border-white/60',
  ghost: 'bg-transparent text-ink underline underline-offset-4 hover:no-underline',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-3 text-[14px]',
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-[52px] px-6 text-[15px]',
}

export function buttonClass(
  variant: ButtonVariant = 'ink',
  size: ButtonSize = 'md',
  className?: string
): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className)
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'ink', size = 'md', className, ...props }: ButtonProps) {
  return <button className={buttonClass(variant, size, className)} {...props} />
}

interface ButtonLinkProps {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  'aria-current'?: 'page' | undefined
}

export function ButtonLink({
  href,
  children,
  variant = 'ink',
  size = 'md',
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  )
}
