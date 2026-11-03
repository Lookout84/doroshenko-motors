import { NextResponse } from 'next/server'

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? 'http://localhost:9000'
  const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? ''
  const body = await request.text()

  const response = await fetch(`${backendUrl}/store/services/${slug}/book`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(publishableKey ? { 'x-publishable-api-key': publishableKey } : {}),
    },
    body,
  })

  const data = await response.json().catch(() => ({}))
  return NextResponse.json(data, { status: response.status })
}
