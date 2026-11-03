import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Локаль за замовчуванням та підтримувані локалі (дублює packages/shared,
// щоб proxy у Edge runtime не залежав від workspace-пакета).
const DEFAULT_LOCALE = 'uk'
const SUPPORTED_LOCALES = ['uk']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const segments = pathname.split('/').filter(Boolean)
  const locale = segments[0]

  if (locale && SUPPORTED_LOCALES.includes(locale)) {
    return NextResponse.next()
  }

  const url = request.nextUrl.clone()
  url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
