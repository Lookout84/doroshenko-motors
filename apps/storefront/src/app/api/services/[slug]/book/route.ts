import { NextResponse } from 'next/server'
import { STORE_HEADERS, storeUrl } from '@/lib/medusa/config'

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const body = await request.text()

  try {
    const response = await fetch(storeUrl(`/store/services/${encodeURIComponent(slug)}/book`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...STORE_HEADERS },
      body,
    })
    const data: unknown = await response.json().catch(() => ({}))
    return NextResponse.json(data, { status: response.status })
  } catch {
    // Бекенд недоступний — форма має показати помилку, а не успіх
    return NextResponse.json({ message: 'Сервіс тимчасово недоступний' }, { status: 502 })
  }
}
