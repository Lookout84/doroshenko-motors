import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { TopBar } from '@/components/layout/top-bar'

interface PageShellProps {
  children: ReactNode
  /** home — топ-бар, кнопка дзвінка в шапці й повний футер. */
  variant?: 'home' | 'page'
}

/** Каркас сторінки: (топ-бар) + шапка + контент + футер. */
export function PageShell({ children, variant = 'page' }: PageShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      {variant === 'home' && <TopBar />}
      <Header variant={variant} />
      <main className="flex-1">{children}</main>
      <Footer variant={variant === 'home' ? 'full' : 'compact'} />
    </div>
  )
}
