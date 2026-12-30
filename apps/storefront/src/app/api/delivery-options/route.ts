import { proxyStore } from '@/lib/medusa/proxy'

export async function GET() {
  return proxyStore('/store/delivery-options')
}
