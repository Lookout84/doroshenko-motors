// Способи доставки замовлення. Вартість у копійках.
// На старті фіксована (без інтеграції з API Нової пошти).

export const DELIVERY_METHODS = ['pickup', 'nova_poshta'] as const
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number]

export const NOVA_POSHTA_DELIVERY_COST_UAH = 150000 // 1500 грн (вантаж/палета, заглушка)

export interface ShippingOption {
  id: DeliveryMethod
  price_uah: number
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'pickup', price_uah: 0 },
  { id: 'nova_poshta', price_uah: NOVA_POSHTA_DELIVERY_COST_UAH },
]

export function isDeliveryMethod(value: unknown): value is DeliveryMethod {
  return typeof value === 'string' && (DELIVERY_METHODS as readonly string[]).includes(value)
}

export function getDeliveryPrice(method: DeliveryMethod): number {
  return SHIPPING_OPTIONS.find((option) => option.id === method)?.price_uah ?? 0
}
