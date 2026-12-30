import { defineConfig, devices } from '@playwright/test'

/** Запускається через `pnpm e2e`: скрипт піднімає базу, бекенд і вітрину. */
export default defineConfig({
  testDir: './e2e',
  // Позиції на складі унікальні й спільні для всіх тестів
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  timeout: 45_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.E2E_STOREFRONT_URL,
    locale: 'uk-UA',
    trace: 'retain-on-failure',
  },
})
