import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Для не-localhost адрес Medusa вмикає SSL, а в модулях губить ssl_mode з адреси
    ...(process.env.DATABASE_URL?.includes('ssl_mode=disable')
      ? { databaseDriverOptions: { connection: { ssl: false } } }
      : {}),
    redisUrl: process.env.REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: [
    {
      // Події в Redis: недоставлені сповіщення менеджеру переживають перезапуск і повторюються
      resolve: '@medusajs/medusa/event-bus-redis',
      options: { redisUrl: process.env.REDIS_URL },
    },
    {
      // Фонові задачі та workflow-кроки (зокрема резервування) виконуються через Redis.
      resolve: '@medusajs/medusa/workflow-engine-redis',
      options: {
        redis: {
          redisUrl: process.env.REDIS_URL,
        },
      },
    },
    {
      // Фото й відео з адмінки. Локальні файли — для розробки й одного сервера.
      resolve: '@medusajs/medusa/file',
      options: {
        providers: [
          {
            resolve: '@medusajs/medusa/file-local',
            id: 'local',
            options: {
              backend_url: `${process.env.MEDUSA_BACKEND_URL ?? 'http://localhost:9000'}/static`,
            },
          },
        ],
      },
    },
    { resolve: './src/modules/vehicle' },
    { resolve: './src/modules/inventory' },
    { resolve: './src/modules/service' },
    { resolve: './src/modules/purchase' },
    { resolve: './src/modules/lead' },
  ],
})
