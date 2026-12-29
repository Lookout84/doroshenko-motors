import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Badge, Button, Container, Heading, Table, Text } from '@medusajs/ui'
import { useCallback, useEffect, useState } from 'react'

type BookingStatus = 'pending' | 'confirmed' | 'cancelled'
type EngineSource = 'buy-from-us' | 'bring-own'

interface ServiceBooking {
  id: string
  customer_name: string
  customer_phone: string
  preferred_date: string
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_year: number | null
  vehicle_vin: string | null
  engine_source: EngineSource | null
  note: string | null
  status: BookingStatus
  service: { title: string } | null
  created_at: string
}

const PAGE_SIZE = 50

const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'cancelled']

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: 'Нова',
  confirmed: 'Підтверджено',
  cancelled: 'Скасовано',
}

const STATUS_COLOR: Record<BookingStatus, 'green' | 'orange' | 'red'> = {
  pending: 'orange',
  confirmed: 'green',
  cancelled: 'red',
}

const ENGINE_SOURCE_LABEL: Record<EngineSource, string> = {
  'buy-from-us': 'Купує у нас',
  'bring-own': 'Привезе свій',
}

const SELECT_CLASS =
  'rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-2 text-sm text-ui-fg-base'

// Бажана дата зберігається як північ UTC, тому форматуємо її теж в UTC.
function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA', { timeZone: 'UTC' })
}

const ServiceBookingsPage = () => {
  const [bookings, setBookings] = useState<ServiceBooking[]>([])
  const [count, setCount] = useState(0)
  const [filter, setFilter] = useState<BookingStatus | ''>('')
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError(null)
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) })
    if (filter) params.set('status', filter)
    try {
      const response = await fetch(`/admin/service-bookings?${params.toString()}`, {
        credentials: 'include',
      })
      if (!response.ok) throw new Error(String(response.status))
      const body = (await response.json()) as { bookings: ServiceBooking[]; count: number }
      setBookings(body.bookings)
      setCount(body.count)
    } catch {
      setBookings([])
      setCount(0)
      setError('Не вдалося завантажити записи. Оновіть сторінку.')
    } finally {
      setLoading(false)
    }
  }, [filter, offset])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  async function changeStatus(id: string, status: BookingStatus) {
    setUpdatingId(id)
    setError(null)
    try {
      const response = await fetch(`/admin/service-bookings/${id}/status`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) throw new Error(String(response.status))
      await fetchBookings()
    } catch {
      setError('Не вдалося змінити статус. Спробуйте ще раз.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <Heading level="h2">Записи на сервіс</Heading>
        <select
          aria-label="Фільтр за статусом"
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value as BookingStatus | '')
            setOffset(0)
          }}
          className={SELECT_CLASS}
        >
          <option value="">Всі статуси</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <Text size="small" className="px-6 pb-3 text-ui-fg-error">
          {error}
        </Text>
      )}

      {loading && bookings.length === 0 ? (
        <Text className="px-6 py-4">Завантаження…</Text>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Створено</Table.HeaderCell>
              <Table.HeaderCell>Бажана дата</Table.HeaderCell>
              <Table.HeaderCell>Клієнт</Table.HeaderCell>
              <Table.HeaderCell>Авто</Table.HeaderCell>
              <Table.HeaderCell>Двигун</Table.HeaderCell>
              <Table.HeaderCell>Статус</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {bookings.map((booking) => (
              <Table.Row key={booking.id}>
                <Table.Cell>{new Date(booking.created_at).toLocaleString('uk-UA')}</Table.Cell>
                <Table.Cell>{formatDay(booking.preferred_date)}</Table.Cell>
                <Table.Cell className="py-2">
                  {booking.customer_name}
                  <Text size="small">
                    <a href={`tel:${booking.customer_phone}`}>{booking.customer_phone}</a>
                  </Text>
                  {booking.note && <Text size="small">{booking.note}</Text>}
                </Table.Cell>
                <Table.Cell className="py-2">
                  {[booking.vehicle_make, booking.vehicle_model, booking.vehicle_year]
                    .filter(Boolean)
                    .join(' ') || '—'}
                  {booking.vehicle_vin && <Text size="small">{booking.vehicle_vin}</Text>}
                </Table.Cell>
                <Table.Cell className="py-2">
                  {booking.engine_source ? ENGINE_SOURCE_LABEL[booking.engine_source] : '—'}
                  {booking.service && <Text size="small">{booking.service.title}</Text>}
                </Table.Cell>
                <Table.Cell className="py-2">
                  <div className="flex items-center gap-2">
                    <Badge color={STATUS_COLOR[booking.status]}>
                      {STATUS_LABEL[booking.status]}
                    </Badge>
                    <select
                      aria-label={`Змінити статус: ${booking.customer_name}`}
                      value={booking.status}
                      disabled={updatingId === booking.id}
                      onChange={(event) =>
                        changeStatus(booking.id, event.target.value as BookingStatus)
                      }
                      className={SELECT_CLASS}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABEL[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      {!loading && !error && bookings.length === 0 && (
        <Text className="px-6 py-4">Записів немає</Text>
      )}

      {count > PAGE_SIZE && (
        <div className="flex items-center justify-between px-6 py-4">
          <Text size="small">
            {offset + 1}–{Math.min(offset + PAGE_SIZE, count)} із {count}
          </Text>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="small"
              disabled={offset === 0 || loading}
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
            >
              Назад
            </Button>
            <Button
              variant="secondary"
              size="small"
              disabled={offset + PAGE_SIZE >= count || loading}
              onClick={() => setOffset(offset + PAGE_SIZE)}
            >
              Далі
            </Button>
          </div>
        </div>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: 'Записи на сервіс',
})

export default ServiceBookingsPage
