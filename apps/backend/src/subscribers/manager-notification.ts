import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { MANAGER_NOTIFICATION, type ManagerNotification } from '../lib/manager-notifications'
import { sendTelegramMessage } from '../lib/telegram'

/** Помилка повертає повідомлення в чергу: Redis повторить спробу пізніше. */
export default async function deliverManagerNotification({
  event,
}: SubscriberArgs<ManagerNotification>) {
  await sendTelegramMessage(event.data.text)
}

export const config: SubscriberConfig = {
  event: MANAGER_NOTIFICATION,
}
