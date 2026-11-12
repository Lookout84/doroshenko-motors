import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Badge, Button, Container, Heading, Table, Text } from '@medusajs/ui'
import { useCallback, useEffect, useState } from 'react'

interface OrderItem {
  handle: string
  title: string
  price_uah: number
}

type PaymentStatus = 'pending' | 'paid' | 'failed'

interface PurchaseOrder {
  id: string
  customer_name: string
  customer_phone: string
  note: string | null
  total_uah: number
  delivery_method: 'pickup' | 'nova_poshta'
  delivery_city: string | null
  delivery_branch: string | null
  delivery_cost_uah: number
  payment_status: PaymentStatus
  payment_provider: string | null
  payment_reference: string | null
  paid_at: string | null
  items: OrderItem[]
  created_at: string
}

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: 'Очікує оплати',
  paid: 'Оплачено',
  failed: 'Не оплачено',
}

const PAYMENT_COLOR: Record<PaymentStatus, 'green' | 'orange' | 'red'> = {
  pending: 'orange',
  paid: 'green',
  failed: 'red',
}

const PROVIDER_LABEL: Record<string, string> = {
  liqpay: 'LiqPay',
}

function formatPrice(amountKopiyky: number): string {
  return `${(amountKopiyky / 100).toLocaleString('uk-UA')} грн`
}

// Завантаження файлу експорту через адмін-сесію (fetch з cookie) → blob → download.
async function downloadFile(url: string, fallbackName: string): Promise<void> {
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

const PurchaseOrdersPage = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)

  const fetchOrders = useCallback(async (paymentFilter: string) => {
    setLoading(true)
    const query = paymentFilter ? `?payment_status=${paymentFilter}` : ''
    try {
      const response = await fetch(`/admin/purchase-orders${query}`, { credentials: 'include' })
      const body = (await response.json()) as { orders: PurchaseOrder[] }
      setOrders(body.orders ?? [])
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders('')
  }, [fetchOrders])

  async function exportFile(format: 'xlsx' | 'csv') {
    setExporting(true)
    setExportError(null)
    try {
      const fallback = format === 'csv' ? 'purchase-orders.csv' : 'purchase-orders.xlsx'
      await downloadFile(`/admin/purchase-orders/export?format=${format}`, fallback)
    } catch (error) {
      setExportError((error as Error).message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <Heading level="h2">Замовлення</Heading>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="small"
            onClick={() => exportFile('xlsx')}
            disabled={exporting}
          >
            {exporting ? 'Експорт…' : 'Експорт Excel'}
          </Button>
          <Button
            variant="transparent"
            size="small"
            onClick={() => exportFile('csv')}
            disabled={exporting}
          >
            CSV
          </Button>
          <select
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value)
              fetchOrders(event.target.value)
            }}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="">Всі оплати</option>
            <option value="pending">Очікує оплати</option>
            <option value="paid">Оплачено</option>
            <option value="failed">Не оплачено</option>
          </select>
        </div>
      </div>

      {exportError && (
        <Text size="small" className="px-6 pb-3 text-ui-fg-error">
          {exportError}
        </Text>
      )}

      {loading ? (
        <Text className="px-6 py-4">Завантаження…</Text>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Дата</Table.HeaderCell>
              <Table.HeaderCell>Клієнт</Table.HeaderCell>
              <Table.HeaderCell>Позиції</Table.HeaderCell>
              <Table.HeaderCell>Доставка</Table.HeaderCell>
              <Table.HeaderCell>Оплата</Table.HeaderCell>
              <Table.HeaderCell>Сума</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {orders.map((order) => (
              <Table.Row key={order.id}>
                <Table.Cell>{new Date(order.created_at).toLocaleString('uk-UA')}</Table.Cell>
                <Table.Cell>
                  {order.customer_name}
                  <Text size="small">{order.customer_phone}</Text>
                </Table.Cell>
                <Table.Cell>{order.items.map((item) => item.title).join(', ')}</Table.Cell>
                <Table.Cell>
                  {order.delivery_method === 'pickup'
                    ? 'Самовивіз'
                    : `Нова пошта ${order.delivery_city ?? ''} ${order.delivery_branch ?? ''}`}
                </Table.Cell>
                <Table.Cell>
                  <Badge color={PAYMENT_COLOR[order.payment_status] ?? 'grey'}>
                    {PAYMENT_LABEL[order.payment_status] ?? order.payment_status}
                  </Badge>
                  {order.payment_provider && (
                    <Text size="small">
                      {PROVIDER_LABEL[order.payment_provider] ?? order.payment_provider}
                      {order.payment_reference ? ` · ${order.payment_reference}` : ''}
                    </Text>
                  )}
                  {order.paid_at && (
                    <Text size="small">{new Date(order.paid_at).toLocaleString('uk-UA')}</Text>
                  )}
                </Table.Cell>
                <Table.Cell>{formatPrice(order.total_uah)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      {!loading && orders.length === 0 && <Text className="px-6 py-4">Замовлень немає</Text>}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: 'Замовлення',
})

export default PurchaseOrdersPage
