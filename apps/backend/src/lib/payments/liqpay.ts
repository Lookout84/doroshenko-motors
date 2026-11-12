import { createHash } from 'node:crypto'

export interface LiqPayPaymentParams {
  orderId: string
  amountKopiyky: number
  description: string
  resultUrl: string
  serverUrl: string
}

export interface LiqPayPaymentResult {
  data: string
  signature: string
}

export interface LiqPayCallbackPayload {
  order_id: string
  payment_id: string
  status: string
  amount: number
  currency: string
}

function publicKey(): string {
  return process.env.LIQPAY_PUBLIC_KEY ?? ''
}

function privateKey(): string {
  return process.env.LIQPAY_PRIVATE_KEY ?? ''
}

export function isLiqPayConfigured(): boolean {
  return publicKey() !== '' && privateKey() !== ''
}

function base64(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64')
}

// Підпис LiqPay: base64(sha1(private_key + data + private_key)), sha1 у бінарному вигляді.
function sign(data: string): string {
  return createHash('sha1')
    .update(privateKey() + data + privateKey())
    .digest('base64')
}

export function createLiqPayPayment(params: LiqPayPaymentParams): LiqPayPaymentResult {
  const payload = {
    version: 3,
    public_key: publicKey(),
    action: 'pay',
    amount: (params.amountKopiyky / 100).toFixed(2),
    currency: 'UAH',
    description: params.description,
    order_id: params.orderId,
    result_url: params.resultUrl,
    server_url: params.serverUrl,
    ...(process.env.LIQPAY_SANDBOX === '1' ? { sandbox: '1' } : {}),
  }

  const data = base64(JSON.stringify(payload))
  return { data, signature: sign(data) }
}

export function verifyLiqPaySignature(data: string, signature: string): boolean {
  const expected = Buffer.from(sign(data))
  const provided = Buffer.from(signature)
  if (expected.length !== provided.length) return false
  return expected.equals(provided)
}

export function parseLiqPayCallback(data: string): LiqPayCallbackPayload {
  const decoded = Buffer.from(data, 'base64').toString('utf8')
  return JSON.parse(decoded) as LiqPayCallbackPayload
}
