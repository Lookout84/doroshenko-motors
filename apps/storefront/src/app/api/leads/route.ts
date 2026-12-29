import { proxyStore } from '@/lib/medusa/proxy'

export async function POST(request: Request) {
  return proxyStore('/store/leads', { method: 'POST', body: await request.text() })
}
