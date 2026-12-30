// Піднімає окреме середовище (база medusa_e2e, свої порти), збирає обидва застосунки
// й запускає Playwright. Робочу базу не чіпає. Прапорець --skip-build бере попередні збірки.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const backendDir = join(root, 'apps/backend')
const serverDir = join(backendDir, '.medusa/server')
const storefrontDir = join(root, 'apps/storefront')
const fromBackend = createRequire(join(backendDir, 'package.json'))
const { Client } = fromBackend('@medusajs/framework/pg')

const args = process.argv.slice(2)
const skipBuild = args.includes('--skip-build')
const playwrightArgs = args.filter((arg) => arg !== '--skip-build' && arg !== '--')

const DB_NAME = 'medusa_e2e'
const pgServer = process.env.E2E_POSTGRES_URL ?? 'postgres://postgres:postgres@localhost:55432'
const redis = process.env.E2E_REDIS_URL ?? 'redis://localhost:56379/9'
const backendPort = 9200
const storefrontPort = 3200
const backendUrl = `http://localhost:${backendPort}`
const storefrontUrl = `http://localhost:${storefrontPort}`

const env = {
  ...process.env,
  DATABASE_URL: `${pgServer}/${DB_NAME}`,
  REDIS_URL: redis,
  JWT_SECRET: 'e2e-jwt',
  COOKIE_SECRET: 'e2e-cookie',
  STOREFRONT_PROXY_SECRET: 'e2e-proxy',
  STORE_CORS: storefrontUrl,
  ADMIN_CORS: backendUrl,
  AUTH_CORS: `${backendUrl},${storefrontUrl}`,
  MEDUSA_BACKEND_URL: backendUrl,
  STORE_URL: storefrontUrl,
  // Пошуковий індекс у тестах не потрібен, а робочий чіпати не можна
  MEILISEARCH_HOST: 'http://127.0.0.1:1',
  MEILISEARCH_API_KEY: '',
  LIQPAY_PUBLIC_KEY: 'e2e_public',
  LIQPAY_PRIVATE_KEY: 'e2e_private',
  LIQPAY_SANDBOX: '0',
  // Замість Telegram відповідає сервер із telegram.spec.ts
  TELEGRAM_API_URL: 'http://127.0.0.1:3290',
  TELEGRAM_BOT_TOKEN: 'e2e-bot',
  TELEGRAM_CHAT_ID: '-100',
  NEXT_PUBLIC_MEDUSA_BACKEND_URL: backendUrl,
  NEXT_PUBLIC_SITE_URL: storefrontUrl,
  E2E_ADMIN_EMAIL: 'admin@e2e.local',
  E2E_ADMIN_PASSWORD: 'e2e-password',
}

const medusaBin = join(backendDir, 'node_modules/@medusajs/cli/cli.js')
const nextBin = join(storefrontDir, 'node_modules/next/dist/bin/next')
const playwrightBin = join(storefrontDir, 'node_modules/@playwright/test/cli.js')

/** Запускає команду й чекає; вивід показує лише в разі помилки. */
function run(title, bin, binArgs, cwd) {
  const started = Date.now()
  const result = spawnSync(process.execPath, [bin, ...binArgs], { cwd, env, encoding: 'utf8' })
  if (result.status !== 0) {
    console.error(`${result.stdout}\n${result.stderr}`)
    throw new Error(`${title}: код ${result.status}`)
  }
  console.log(`✓ ${title} (${Math.round((Date.now() - started) / 1000)} с)`)
  return result.stdout
}

async function recreateDatabase() {
  const client = new Client({ connectionString: `${pgServer}/postgres` })
  await client.connect()
  await client.query(`drop database if exists ${DB_NAME} with (force)`)
  await client.query(`create database ${DB_NAME}`)
  await client.end()
}

async function assertPortFree(url) {
  const busy = await fetch(url).then(
    () => true,
    () => false
  )
  if (busy) throw new Error(`${url} уже зайнято: зупиніть попередній запуск`)
}

const servers = []

/** Запускає сервер і чекає, доки він відповість. */
async function serve(title, bin, binArgs, cwd, url) {
  let output = ''
  const child = spawn(process.execPath, [bin, ...binArgs], { cwd, env })
  servers.push(child)
  const collect = (chunk) => {
    output = (output + chunk).slice(-20_000)
  }
  child.stdout.on('data', collect)
  child.stderr.on('data', collect)

  const deadline = Date.now() + 90_000
  while (Date.now() < deadline && child.exitCode === null) {
    const ready = await fetch(url).then(
      (response) => response.ok,
      () => false
    )
    if (ready) {
      console.log(`✓ ${title}: ${url}`)
      return
    }
    await new Promise((done) => setTimeout(done, 500))
  }
  throw new Error(`${title} не запустився\n${output}`)
}

let exitCode = 1
try {
  await assertPortFree(backendUrl)
  await assertPortFree(storefrontUrl)

  if (!skipBuild || !existsSync(serverDir)) {
    run('збірка бекенду', medusaBin, ['build'], backendDir)
  }
  await recreateDatabase()
  run('міграції', medusaBin, ['db:migrate', '--execute-safe-links'], serverDir)
  run('тестові дані', medusaBin, ['exec', './src/scripts/seed.js'], serverDir)
  const setup = run('ключ вітрини', medusaBin, ['exec', './src/scripts/setup-store.js'], serverDir)
  const key = /NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=(pk_\w+)/.exec(setup)?.[1]
  if (!key) throw new Error('Скрипт setup-store не повернув ключ вітрини')
  env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY = key
  run(
    'адміністратор',
    medusaBin,
    ['user', '-e', env.E2E_ADMIN_EMAIL, '-p', env.E2E_ADMIN_PASSWORD],
    serverDir
  )
  // Ключ нової бази вшивається у вітрину під час збірки, тому її збираємо завжди
  run('збірка вітрини', nextBin, ['build'], storefrontDir)

  await serve(
    'бекенд',
    medusaBin,
    ['start', '--port', String(backendPort)],
    serverDir,
    `${backendUrl}/health`
  )
  await serve(
    'вітрина',
    nextBin,
    ['start', '-p', String(storefrontPort)],
    storefrontDir,
    `${storefrontUrl}/robots.txt`
  )

  // Асинхронно: інакше ніхто не читав би логи серверів, і переповнений канал їх зупинив би
  const tests = spawn(process.execPath, [playwrightBin, 'test', ...playwrightArgs], {
    cwd: storefrontDir,
    env: { ...env, E2E_BACKEND_URL: backendUrl, E2E_STOREFRONT_URL: storefrontUrl },
    stdio: 'inherit',
  })
  exitCode = await new Promise((done) => tests.on('close', (code) => done(code ?? 1)))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
} finally {
  servers.forEach((child) => child.kill())
}
process.exit(exitCode)
