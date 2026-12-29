import { proxyStore } from '@/lib/medusa/proxy'

export async function POST(request: Request) {
  return proxyStore('/store/orders', {
    method: 'POST',
    body: await request.text(),
    touchesCatalog: true,
  })
}
