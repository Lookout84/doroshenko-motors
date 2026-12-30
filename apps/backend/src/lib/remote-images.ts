import type { MedusaContainer } from '@medusajs/framework/types'
import { uploadFilesWorkflow } from '@medusajs/medusa/core-flows'

/** Типи фото, які приймаємо, і розширення файлу для кожного. */
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const ATTEMPTS = 3
const TIMEOUT_MS = 20_000
const MAX_BYTES = 15 * 1024 * 1024

interface RemoteImage {
  content: string
  mimeType: string
}

export interface StoredImages {
  urls: string[]
  /** Адреси, які не вдалося завантажити. */
  failed: string[]
}

async function download(url: string): Promise<RemoteImage | null> {
  if (!url.startsWith('https://')) return null

  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      const mimeType = response.headers.get('content-type')?.split(';')[0].trim() ?? ''
      if (response.ok && mimeType in EXTENSIONS) {
        const body = Buffer.from(await response.arrayBuffer())
        if (body.length === 0 || body.length > MAX_BYTES) return null
        return { content: body.toString('base64'), mimeType }
      }
      // 4xx повторювати немає сенсу, крім обмеження частоти
      if (response.status < 500 && response.status !== 429) return null
    } catch {
      // Мережева помилка або тайм-аут — пробуємо ще раз
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000))
  }
  return null
}

/**
 * Копіює фото із зовнішніх адрес у файлове сховище Medusa, зберігаючи порядок.
 * Недоступні фото пропускаються, щоб одне з них не зупиняло весь імпорт.
 */
export async function storeRemoteImages(
  container: MedusaContainer,
  sources: string[],
  filePrefix: string
): Promise<StoredImages> {
  const images = await Promise.all(sources.map(download))
  const failed = sources.filter((_, index) => images[index] === null)

  const files = images.flatMap((image, index) =>
    image
      ? [
          {
            filename: `${filePrefix}-${index + 1}.${EXTENSIONS[image.mimeType]}`,
            mimeType: image.mimeType,
            content: image.content,
            access: 'public' as const,
          },
        ]
      : []
  )
  if (files.length === 0) return { urls: [], failed }

  const { result } = await uploadFilesWorkflow(container).run({ input: { files } })
  return { urls: result.map((file) => file.url), failed }
}
