import Link from 'next/link'
import { cn } from '@/lib/cn'

interface LogoProps {
  className?: string
  /** compact — менший кегль для футера й мобільної шапки. */
  size?: 'default' | 'compact'
}

/** Логотип: Barlow Condensed 700, uppercase, «Doroshenko» білим, «Motors» — accent. */
export function Logo({ className, size = 'default' }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="Doroshenko Motors — на головну"
      className={cn(
        'font-display inline-block shrink-0 font-bold uppercase leading-none tracking-[0.02em] whitespace-nowrap',
        size === 'default' ? 'text-[24px] md:text-[30px]' : 'text-[20px] md:text-[24px]',
        className
      )}
    >
      <span className="text-white">Doroshenko</span> <span className="text-accent">Motors</span>
    </Link>
  )
}
