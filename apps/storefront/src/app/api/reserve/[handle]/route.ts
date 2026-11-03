import { NextResponse } from 'next/server'

export async function POST(_request: Request, context: { params: Promise<{ handle: string }> }) {
  const { handle } = await context.params
  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? 'http://localhost:9000'
  const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? ''

  const response = await fetch(`${backendUrl}/store/catalog/${handle}/reserve`, {
    method: 'POST',
    headers: publishableKey ? { 'x-publishable-api-key': publishableKey } : undefined,
  })

  const body = await response.json().catch(() => ({}))
  return NextResponse.json(body, { status: response.status })
}
