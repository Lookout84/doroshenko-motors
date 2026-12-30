import { defineMiddlewares } from '@medusajs/framework/http'
import { rateLimit } from '../lib/rate-limit'

const MINUTE = 60 * 1000

/**
 * Публічні дії, якими бот міг би зарезервувати весь склад або засипати менеджера заявками.
 * Запас узято на кількох покупців за однією адресою (офіс, мобільний оператор).
 */
export default defineMiddlewares({
  routes: [
    {
      matcher: '/store/catalog/:id/reserve',
      method: ['POST'],
      middlewares: [rateLimit({ name: 'reserve', max: 15, windowMs: 30 * MINUTE })],
    },
    {
      matcher: '/store/orders',
      method: ['POST'],
      middlewares: [rateLimit({ name: 'order', max: 10, windowMs: 60 * MINUTE })],
    },
    {
      matcher: '/store/leads',
      method: ['POST'],
      middlewares: [rateLimit({ name: 'lead', max: 10, windowMs: 60 * MINUTE })],
    },
    {
      matcher: '/store/services/:slug/book',
      method: ['POST'],
      middlewares: [rateLimit({ name: 'booking', max: 10, windowMs: 60 * MINUTE })],
    },
  ],
})
