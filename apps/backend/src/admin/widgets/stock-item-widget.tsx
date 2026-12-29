import { defineWidgetConfig } from '@medusajs/admin-sdk'
import { Badge, Button, Container, Heading, Input, Label, Text } from '@medusajs/ui'
import type { AdminProduct, DetailWidgetProps } from '@medusajs/framework/types'
import { useEffect, useRef, useState } from 'react'

interface StockItem {
  id: string
  inventory_number: string
  status: 'available' | 'reserved' | 'sold'
  type: string
  product_handle: string
  product_title: string
  video_url: string | null
}

const STATUS_LABEL: Record<string, string> = {
  available: 'В наявності',
  reserved: 'Зарезервовано',
  sold: 'Продано',
}

const STATUS_COLOR: Record<string, 'green' | 'orange' | 'grey'> = {
  available: 'green',
  reserved: 'orange',
  sold: 'grey',
}

/** Відео запуску: посилання на YouTube або завантажений файл. */
const VideoEditor = ({ item }: { item: StockItem }) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const [saved, setSaved] = useState(item.video_url ?? '')
  const [value, setValue] = useState(item.video_url ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  async function save(url: string) {
    setBusy(true)
    setMessage(null)
    try {
      const response = await fetch(`/admin/stock-items/${item.id}/video`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ video_url: url || null }),
      })
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { message?: string }
        throw new Error(body.message ?? 'Не вдалося зберегти відео')
      }
      setSaved(url)
      setValue(url)
      setMessage({ text: url ? 'Відео збережено' : 'Відео прибрано', error: false })
    } catch (error) {
      setMessage({ text: (error as Error).message, error: true })
    } finally {
      setBusy(false)
    }
  }

  async function upload(file: File) {
    setBusy(true)
    setMessage(null)
    try {
      const form = new FormData()
      form.append('files', file)
      const response = await fetch('/admin/uploads', {
        method: 'POST',
        credentials: 'include',
        body: form,
      })
      const body = (await response.json().catch(() => ({}))) as { files?: Array<{ url: string }> }
      const url = body.files?.[0]?.url
      if (!response.ok || !url) throw new Error('Не вдалося завантажити файл')
      await save(url)
    } catch (error) {
      setMessage({ text: (error as Error).message, error: true })
      setBusy(false)
    }
  }

  return (
    <div className="border-t border-ui-border-base px-6 py-4">
      <Label htmlFor="stock-video">Відео запуску</Label>
      <Text size="small" className="text-ui-fg-subtle">
        Посилання на YouTube або файл MP4. Фото додаються в блоці «Media» цього товару.
      </Text>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <div className="min-w-60 flex-1">
          <Input
            id="stock-video"
            type="url"
            placeholder="https://youtu.be/…"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </div>
        <Button
          size="small"
          disabled={busy || value.trim() === saved}
          onClick={() => save(value.trim())}
        >
          Зберегти
        </Button>
        <Button
          size="small"
          variant="secondary"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          Завантажити файл
        </Button>
        {saved && (
          <Button size="small" variant="transparent" disabled={busy} onClick={() => save('')}>
            Прибрати
          </Button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="video/mp4,video/webm"
          aria-label="Файл відео"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) upload(file)
          }}
        />
      </div>
      {message && (
        <Text size="small" className={message.error ? 'mt-2 text-ui-fg-error' : 'mt-2'}>
          {message.text}
        </Text>
      )}
    </div>
  )
}

const StockItemWidget = ({ data }: DetailWidgetProps<AdminProduct>) => {
  const [item, setItem] = useState<StockItem | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch(`/admin/stock-items?handle=${encodeURIComponent(data.handle)}`, {
      credentials: 'include',
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { items?: StockItem[] } | null) => {
        if (!cancelled) {
          setItem(body?.items?.[0] ?? null)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [data.handle])

  if (loading) {
    return <Text>Завантаження…</Text>
  }

  if (!item) {
    return (
      <Container className="p-0">
        <div className="px-6 py-4">
          <Text>Позицію складу не знайдено</Text>
        </div>
      </Container>
    )
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Склад</Heading>
        <Badge color={STATUS_COLOR[item.status] ?? 'grey'}>
          {STATUS_LABEL[item.status] ?? item.status}
        </Badge>
      </div>
      <div className="px-6 pb-4">
        <Text size="small">Інвентарний №: {item.inventory_number}</Text>
      </div>
      <VideoEditor key={item.id} item={item} />
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: 'product.details',
})

export default StockItemWidget
