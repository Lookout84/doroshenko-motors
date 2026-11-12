'use client'

import { useEffect, useRef } from 'react'

const LIQPAY_SCRIPT = 'https://static.liqpay.ua/libjs/checkout.js'

interface LiqPayResult {
  status?: string
  order_id?: string
}

interface LiqPayCheckoutInstance {
  on: (event: string, callback: (result: LiqPayResult) => void) => LiqPayCheckoutInstance
}

declare global {
  interface Window {
    LiqPayCheckout?: {
      init: (options: {
        data: string
        signature: string
        mode: 'embed' | 'popup'
        embedTo: string
        language: string
      }) => LiqPayCheckoutInstance
    }
  }
}

interface LiqPayWidgetProps {
  data: string
  signature: string
  onPaid: () => void
}

export function LiqPayWidget({ data, signature, onPaid }: LiqPayWidgetProps) {
  const onPaidRef = useRef(onPaid)

  useEffect(() => {
    onPaidRef.current = onPaid
  })

  useEffect(() => {
    let script: HTMLScriptElement | null = null
    const container = document.getElementById('liqpay-checkout')

    function init() {
      window.LiqPayCheckout?.init({
        data,
        signature,
        mode: 'embed',
        embedTo: '#liqpay-checkout',
        language: 'uk',
      }).on('liqpay.callback', (result) => {
        if (result.status === 'success' || result.status === 'sandbox') {
          onPaidRef.current()
        }
      })
    }

    if (window.LiqPayCheckout) {
      init()
      return
    }

    script = document.createElement('script')
    script.src = LIQPAY_SCRIPT
    script.async = true
    script.onload = init
    document.body.appendChild(script)

    return () => {
      if (script) script.remove()
      if (container) container.innerHTML = ''
    }
  }, [data, signature])

  return <div id="liqpay-checkout" />
}
