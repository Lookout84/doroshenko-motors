import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Badge, Button, Container, Heading, Table, Text } from '@medusajs/ui'
import { useCallback, useEffect, useState } from 'react'

interface StockItem {
  id: string
  inventory_number: string
  status: 'available' | 'reserved' | 'sold'
  type: 'engine' | 'gearbox' | 'part'
  price_uah: number | null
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

const TYPE_LABEL: Record<string, string> = {
  engine: 'Двигун',
  gearbox: 'КПП',
  part: 'Запчастина',
}

function formatPrice(amountKopiyky: number | null): string {
  if (amountKopiyky === null) return '—'
  return `${(amountKopiyky / 100).toLocaleString('uk-UA')} грн`
}

// Завантаження CSV через адмін-сесію (fetch з cookie) → blob → download.
async function downloadCsv(url: string, fallbackName: string): Promise<void> {
  const response = await fetch(url, { credentials: 'include' })
  if (!response.ok) {
    throw new Error(`Експорт недоступний (${response.status})`)
  }
  const disposition = response.headers.get('content-disposition') ?? ''
  const match = /filename="([^"]+)"/.exec(disposition)
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = match?.[1] ?? fallbackName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

const StockItemsPage = () => {
  const [items, setItems] = useState<StockItem[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [reindexing, setReindexing] = useState(false)
  const [reindexMessage, setReindexMessage] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  const fetchItems = useCallback(async (statusFilter: string) => {
    setLoading(true)
    const query = statusFilter ? `?status=${statusFilter}` : ''
    try {
      const response = await fetch(`/admin/stock-items${query}`, { credentials: 'include' })
      const body = (await response.json()) as { items: StockItem[] }
      setItems(body.items ?? [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchItems('')
  }, [fetchItems])

  async function changeStatus(id: string, status: string) {
    await fetch(`/admin/stock-items/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    })
    await fetchItems(filter)
  }

  async function reindexSearch() {
    setReindexing(true)
    setReindexMessage(null)
    try {
      const response = await fetch('/admin/search/reindex', {
        method: 'POST',
        credentials: 'include',
      })
      const body = (await response.json()) as { indexed?: number; message?: string }
      if (response.ok) {
        setReindexMessage(`Проіндексовано позицій: ${body.indexed ?? 0}`)
      } else {
        setReindexMessage(body.message ?? 'Помилка переіндексації')
      }
    } catch {
      setReindexMessage('Помилка переіндексації')
    } finally {
      setReindexing(false)
    }
  }

  async function exportCsv() {
    setExporting(true)
    setReindexMessage(null)
    try {
      await downloadCsv('/admin/stock-items/export', 'stock-items.csv')
    } catch (error) {
      setReindexMessage((error as Error).message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <Heading level="h2">Склад</Heading>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="small" onClick={exportCsv} disabled={exporting}>
            {exporting ? 'Експорт…' : 'Експорт CSV'}
          </Button>
          <Button variant="secondary" size="small" onClick={reindexSearch} disabled={reindexing}>
            {reindexing ? 'Індексація…' : 'Переіндексувати пошук'}
          </Button>
          <select
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value)
              fetchItems(event.target.value)
            }}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Всі статуси</option>
            <option value="available">В наявності</option>
            <option value="reserved">Зарезервовано</option>
            <option value="sold">Продано</option>
          </select>
        </div>
      </div>

      {reindexMessage && (
        <Text size="small" className="px-6 pb-3">
          {reindexMessage}
        </Text>
      )}

      {loading ? (
        <Text className="px-6 py-4">Завантаження…</Text>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Інв. №</Table.HeaderCell>
              <Table.HeaderCell>Товар</Table.HeaderCell>
              <Table.HeaderCell>Тип</Table.HeaderCell>
              <Table.HeaderCell>Ціна</Table.HeaderCell>
              <Table.HeaderCell>Статус</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {items.map((item) => (
              <Table.Row key={item.id}>
                <Table.Cell>{item.inventory_number}</Table.Cell>
                <Table.Cell>
                  {item.product_title}
                  <Text size="small">{item.product_handle}</Text>
                </Table.Cell>
                <Table.Cell>{TYPE_LABEL[item.type] ?? item.type}</Table.Cell>
                <Table.Cell>{formatPrice(item.price_uah)}</Table.Cell>
                <Table.Cell>
                  <Badge color={STATUS_COLOR[item.status] ?? 'grey'}>
                    {STATUS_LABEL[item.status] ?? item.status}
                  </Badge>
                  <select
                    value={item.status}
                    onChange={(event) => changeStatus(item.id, event.target.value)}
                    className="mt-1 block rounded-md border border-zinc-300 px-2 py-1 text-sm"
                  >
                    <option value="available">В наявності</option>
                    <option value="reserved">Зарезервовано</option>
                    <option value="sold">Продано</option>
                  </select>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      {!loading && items.length === 0 && <Text className="px-6 py-4">Позицій не знайдено</Text>}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: 'Склад',
})

export default StockItemsPage
