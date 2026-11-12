import type { Locale } from '@doroshenko-motors/shared'
import uk from '@/messages/uk.json'

export interface Dictionary {
  header: {
    nav: {
      home: string
      engines: string
      gearboxes: string
      parts: string
      service: string
    }
    phone: string
  }
  footer: {
    note: string
    rights: string
  }
  home: {
    title: string
    subtitle: string
    stockHint: string
    cta: string
  }
  status: {
    ok: string
    error: string
  }
  stockStatus: {
    available: string
    reserved: string
    sold: string
  }
  catalog: {
    title: string
    empty: string
    filter: {
      all: string
      engine: string
      gearbox: string
      part: string
    }
  }
  detail: {
    back: string
    condition: string
    donor: string
    compatibility: string
    mileage: string
    warranty: string
    video: string
    notFound: string
    engineCode: string
    volume: string
    fuel: string
    power: string
    gearboxType: string
    gearboxCode: string
    gears: string
    drive: string
    category: string
    oem: string
    inventoryNumber: string
    similar: string
    fuelValues: Record<string, string>
    gearboxValues: Record<string, string>
    driveValues: Record<string, string>
  }
  reserve: {
    button: string
    success: string
    conflict: string
    error: string
    unavailable: string
    sold: string
  }
  services: {
    title: string
    back: string
    priceFrom: string
    duration: string
    hours: string
    notFound: string
  }
  booking: {
    title: string
    name: string
    phone: string
    date: string
    note: string
    submit: string
    success: string
    error: string
  }
  cart: {
    title: string
    empty: string
    total: string
    remove: string
    toCatalog: string
    add: string
    added: string
  }
  order: {
    title: string
    name: string
    phone: string
    note: string
    submit: string
    success: string
    error: string
  }
  delivery: {
    title: string
    pickup: string
    novaPoshta: string
    city: string
    branch: string
    cost: string
    total: string
  }
  seo: {
    homeTitle: string
    homeDescription: string
    catalogTitle: string
    catalogDescription: string
    servicesTitle: string
    servicesDescription: string
    cartTitle: string
  }
  search: {
    title: string
    placeholder: string
    submit: string
    empty: string
    results: string
  }
  payment: {
    title: string
    resultTitle: string
    resultNote: string
  }
}

const dictionaries: Record<Locale, Dictionary> = {
  uk,
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
