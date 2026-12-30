import { proxyStore } from '@/lib/medusa/proxy'

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  return proxyStore(`/store/services/${encodeURIComponent(slug)}/book`, {
    method: 'POST',
    body: await request.text(),
  })
}
