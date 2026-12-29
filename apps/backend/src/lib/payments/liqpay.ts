import { createHash, timingSafeEqual } from 'node:crypto'

export interface LiqPayPaymentParams {
  orderId: string
  amountKopiyky: number
  description: string
  resultUrl: string
  serverUrl: string
  /** Після цього часу LiqPay не прийме оплату. */
  expiresAt: Date
}

export interface LiqPayPaymentResult {
  data: string
  signature: string
}

export type LiqPayOutcome = 'paid' | 'failed' | 'refunded' | 'pending'

export interface LiqPayCallbackPayload {
  order_id: string
  payment_id?: string | number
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
    // Формат LiqPay: «YYYY-MM-DD HH:mm:ss», UTC
    expired_date: params.expiresAt.toISOString().slice(0, 19).replace('T', ' '),
    ...(process.env.LIQPAY_SANDBOX === '1' ? { sandbox: '1' } : {}),
  }

  const data = base64(JSON.stringify(payload))
  return { data, signature: sign(data) }
}

export function verifyLiqPaySignature(data: string, signature: string): boolean {
  const expected = Buffer.from(sign(data))
  const provided = Buffer.from(signature)
  return expected.length === provided.length && timingSafeEqual(expected, provided)
}

export function parseLiqPayCallback(data: string): LiqPayCallbackPayload {
  const decoded = Buffer.from(data, 'base64').toString('utf8')
  return JSON.parse(decoded) as LiqPayCallbackPayload
}

/**
 * Статус LiqPay → результат для замовлення. Проміжні статуси (processing, wait_accept, 3ds_verify…)
 * не є відмовою: остаточний прийде окремим callback.
 */
export function liqPayOutcome(status: string): LiqPayOutcome {
  if (status === 'success') return 'paid'
  // Тестові платежі зараховуємо лише в тестовому режимі
  if (status === 'sandbox') return process.env.LIQPAY_SANDBOX === '1' ? 'paid' : 'pending'
  if (status === 'failure' || status === 'error') return 'failed'
  if (status === 'reversed') return 'refunded'
  return 'pending'
}
