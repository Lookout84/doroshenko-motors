import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  agentRules: false,
  // Індикатор dev-режиму заважає скриншотам для звірки з макетом
  devIndicators: false,
  experimental: {
    // Агентський nudge про апгрейд Next блокує запуск dev-сервера у скриншот-скриптах.
    // Сама рекомендація оновлення лишається в README/звіті для користувача.
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
