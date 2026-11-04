import { defineWidgetConfig } from '@medusajs/admin-sdk'
import { Badge, Container, Heading, Text } from '@medusajs/ui'
import type { AdminProduct, DetailWidgetProps } from '@medusajs/framework/types'
import { useEffect, useState } from 'react'

interface StockItem {
  id: string
  inventory_number: string
  status: 'available' | 'reserved' | 'sold'
  type: string
  product_handle: string
  product_title: string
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
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: 'product.details',
})

export default StockItemWidget
