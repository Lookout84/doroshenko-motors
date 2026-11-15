import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  agentRules: false,
  // Індикатор dev-режиму заважає скриншотам для звірки з макетом
  devIndicators: false,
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
