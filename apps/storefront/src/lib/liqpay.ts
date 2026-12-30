export const LIQPAY_CHECKOUT_URL = 'https://www.liqpay.ua/api/3/checkout'

export interface LiqPayPayment {
  data: string
  signature: string
}

/** Переходить на сторінку оплати LiqPay (POST-форма, як вимагає їхній API). */
export function redirectToLiqPay(payment: LiqPayPayment): void {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = LIQPAY_CHECKOUT_URL
  for (const [name, value] of Object.entries({
    data: payment.data,
    signature: payment.signature,
  })) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
}
