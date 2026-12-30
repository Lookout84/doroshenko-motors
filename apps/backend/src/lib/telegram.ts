const REQUEST_TIMEOUT_MS = 10_000
/** Обмеження Telegram на довжину повідомлення. */
const MAX_TEXT_LENGTH = 4096

interface TelegramResponse<T> {
  ok: boolean
  result?: T
  description?: string
}

export function telegramChatId(): string {
  return process.env.TELEGRAM_CHAT_ID ?? ''
}

export function hasTelegramToken(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN)
}

export function isTelegramConfigured(): boolean {
  return hasTelegramToken() && telegramChatId() !== ''
}

/** Виклик Bot API. Адреса містить токен, тому в тексти помилок вона не потрапляє. */
export async function callTelegram<T>(
  method: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const base = process.env.TELEGRAM_API_URL || 'https://api.telegram.org'
  let response: Response
  try {
    response = await fetch(`${base}/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new Error("Telegram: немає з'єднання")
  }

  const body = (await response.json().catch(() => null)) as TelegramResponse<T> | null
  if (!response.ok || !body?.ok) {
    throw new Error(`Telegram: ${response.status} ${body?.description ?? 'невідома відповідь'}`)
  }
  return body.result as T
}

/** Без parse_mode: дані клієнта показуються як є, розмітка в них не спрацює. */
export async function sendTelegramMessage(text: string): Promise<void> {
  await callTelegram('sendMessage', {
    chat_id: telegramChatId(),
    text: text.slice(0, MAX_TEXT_LENGTH),
    link_preview_options: { is_disabled: true },
  })
}
