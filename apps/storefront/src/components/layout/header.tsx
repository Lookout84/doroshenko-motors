import { Suspense } from 'react'
import { CartLink } from '@/components/cart/cart-link'
import { ActiveNavList } from '@/components/layout/active-nav-list'
import { Logo } from '@/components/layout/logo'
import { MobileMenu } from '@/components/layout/mobile-menu'
import { NavList } from '@/components/layout/nav-list'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { navItems } from '@/lib/nav'

interface HeaderProps {
  /** На головній показуємо кнопку «Зворотний дзвінок». */
  variant?: 'home' | 'page'
}

export function Header({ variant = 'page' }: HeaderProps) {
  const isHome = variant === 'home'

  return (
    <header className="border-b border-line-dark bg-ink">
      <Container
        className={cn(
          'flex items-center justify-between gap-4',
          isHome ? 'py-4 md:py-[18px]' : 'py-[18px]'
        )}
      >
        <div className="flex items-center gap-4 xl:gap-4">
          <Logo />
          <nav aria-label="Головне меню" className="hidden xl:block">
            <Suspense fallback={<NavList items={navItems} />}>
              <ActiveNavList items={navItems} />
            </Suspense>
          </nav>
        </div>

        <div className="flex items-center gap-3 md:gap-3">
          <a
            href={site.phoneHref}
            className="hidden text-[16px] font-semibold whitespace-nowrap text-white md:inline-block"
          >
            {site.phoneLabel}
          </a>

          <CartLink
            fallback={
              isHome && (
                <span className="hidden xl:inline-flex">
                  <ButtonLink href="/#callback" variant="accent" size="sm">
                    {uk.common.callback}
                  </ButtonLink>
                </span>
              )
            }
          />

          <MobileMenu items={navItems} showCallback={isHome} />
        </div>
      </Container>
    </header>
  )
}
