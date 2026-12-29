/**
 * Глобальні контакти, цифри та заглушки макета.
 * Усі значення з [ДУЖКАМИ] з макета живуть тут, а не в JSX.
 */
export const site = {
  name: 'Doroshenko Motors',
  phoneLabel: '+38 (0XX) XXX-XX-XX',
  phoneHref: 'tel:+380000000000',
  email: 'info@doroshenko-motors.ua',
  city: '[МІСТО]',
  address: '[АДРЕСА]',
  workHours: 'Пн–Сб 9:00–18:00',
  stats: {
    engines: '100+',
    gearboxes: '300+',
  },
  /** true — тексти гарантії й доставки заповнено: сторінки потрапляють у пошук і sitemap. */
  policiesReady: false as boolean,
  warrantyDays: 30,
  reservationMinutes: 30,
  replacementDays: 3,
  /** Slug послуги в Medusa, на яку створюються заявки з форми запису. */
  replacementServiceSlug: 'zamena-dvyguna',
  prices: {
    replacementFrom: 12000,
    engineWithReplacementFrom: 45000,
  },
} as const

export type SiteConfig = typeof site
