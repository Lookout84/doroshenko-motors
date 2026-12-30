import {
  callTelegram,
  hasTelegramToken,
  isTelegramConfigured,
  sendTelegramMessage,
} from '../lib/telegram'

interface TelegramChat {
  id: number
  type: string
  title?: string
  first_name?: string
}

interface TelegramUpdate {
  message?: { chat: TelegramChat }
  my_chat_member?: { chat: TelegramChat }
}

/** Допомагає підключити бота: показує id чатів або надсилає пробне повідомлення. */
export default async function run() {
  if (!hasTelegramToken()) {
    console.log('Впишіть TELEGRAM_BOT_TOKEN у .env (токен видає @BotFather)')
    return
  }
  if (isTelegramConfigured()) {
    await sendTelegramMessage('Doroshenko Motors: сповіщення підключено')
    console.log('Пробне повідомлення надіслано')
    return
  }

  const updates = await callTelegram<TelegramUpdate[]>('getUpdates')
  const chats = new Map<number, TelegramChat>()
  for (const update of updates) {
    const chat = update.message?.chat ?? update.my_chat_member?.chat
    if (chat) chats.set(chat.id, chat)
  }
  if (chats.size === 0) {
    console.log('Чатів не знайдено: напишіть боту /start або додайте його в групу й повторіть')
    return
  }
  for (const chat of chats.values()) {
    console.log(`TELEGRAM_CHAT_ID=${chat.id}  (${chat.title ?? chat.first_name ?? chat.type})`)
  }
}
