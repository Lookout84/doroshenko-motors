import type { NextConfig } from 'next'

/** Домени, з яких next/image стискає фото: бекенд і, за потреби, S3/CDN. */
const mediaPatterns = [
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL,
  process.env.NEXT_PUBLIC_MEDIA_URL,
].flatMap((value) => (value ? [new URL('/**', value)] : []))

const nextConfig: NextConfig = {
  images: { remotePatterns: mediaPatterns },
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
