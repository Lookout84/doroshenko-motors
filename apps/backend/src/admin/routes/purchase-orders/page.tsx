import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Badge, Container, Heading, Table, Text } from '@medusajs/ui'
import { useEffect, useState } from 'react'

interface OrderItem {
  handle: string
  title: string
  price_uah: number
}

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
  items: OrderItem[]
  created_at: string
}

function formatPrice(amountKopiyky: number): string {
  return `${(amountKopiyky / 100).toLocaleString('uk-UA')} грн`
}

const PurchaseOrdersPage = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch('/admin/purchase-orders', { credentials: 'include' })
      .then((response) => response.json())
      .then((body: { orders: PurchaseOrder[] }) => {
        if (!cancelled) setOrders(body.orders ?? [])
      })
      .catch(() => {
        if (!cancelled) setOrders([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Container className="p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Замовлення</Heading>
      </div>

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
