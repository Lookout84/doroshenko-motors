'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const INTERVAL_MS = 5000
const MAX_ATTEMPTS = 24

/** Поки чекаємо підтвердження від LiqPay, оновлює сторінку кожні 5 с протягом 2 хвилин. */
export function OrderRefresher() {
  const router = useRouter()

  useEffect(() => {
    let attempts = 0
    const timer = window.setInterval(() => {
      attempts += 1
      router.refresh()
      if (attempts >= MAX_ATTEMPTS) window.clearInterval(timer)
    }, INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [router])

  return null
}
