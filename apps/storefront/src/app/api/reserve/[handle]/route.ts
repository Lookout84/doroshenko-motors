import { proxyStore } from '@/lib/medusa/proxy'

interface ReserveContext {
  params: Promise<{ handle: string }>
}

export async function POST(_request: Request, context: ReserveContext) {
  const { handle } = await context.params
  return proxyStore(`/store/catalog/${encodeURIComponent(handle)}/reserve`, {
    method: 'POST',
    touchesCatalog: true,
  })
}

/** Зняття резерву: токен покупця передається заголовком x-reservation-token. */
export async function DELETE(request: Request, context: ReserveContext) {
  const { handle } = await context.params
  return proxyStore(`/store/catalog/${encodeURIComponent(handle)}/reserve`, {
    method: 'DELETE',
    headers: { 'x-reservation-token': request.headers.get('x-reservation-token') ?? '' },
    touchesCatalog: true,
  })
}
