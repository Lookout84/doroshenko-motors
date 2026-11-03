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
}

const dictionaries: Record<Locale, Dictionary> = {
  uk,
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
