import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Badge, Button, Container, Heading, Table, Text } from '@medusajs/ui'
import { useCallback, useEffect, useState } from 'react'

type LeadStatus = 'new' | 'done'

interface Lead {
  id: string
  type: 'callback' | 'restock'
  customer_name: string | null
  customer_phone: string
  product_handle: string | null
  product_title: string | null
  status: LeadStatus
  created_at: string
}

const PAGE_SIZE = 50

const TYPE_LABEL: Record<Lead['type'], string> = {
  callback: 'Зворотний дзвінок',
  restock: 'Повідомити про надходження',
}

const LeadsPage = () => {
  const [leads, setLeads] = useState<Lead[]>([])
  const [count, setCount] = useState(0)
  const [filter, setFilter] = useState<LeadStatus | ''>('')
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setError(null)
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) })
    if (filter) params.set('status', filter)
    try {
      const response = await fetch(`/admin/leads?${params.toString()}`, { credentials: 'include' })
      if (!response.ok) throw new Error(String(response.status))
      const body = (await response.json()) as { leads: Lead[]; count: number }
      setLeads(body.leads)
      setCount(body.count)
    } catch {
      setLeads([])
      setCount(0)
      setError('Не вдалося завантажити звернення. Оновіть сторінку.')
    } finally {
      setLoading(false)
    }
  }, [filter, offset])

  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  async function changeStatus(id: string, status: LeadStatus) {
    setUpdatingId(id)
    setError(null)
    try {
      const response = await fetch(`/admin/leads/${id}/status`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) throw new Error(String(response.status))
      await fetchLeads()
    } catch {
      setError('Не вдалося змінити статус. Спробуйте ще раз.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <Heading level="h2">Звернення</Heading>
        <select
          aria-label="Фільтр за статусом"
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value as LeadStatus | '')
            setOffset(0)
          }}
          className="rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-2 text-sm text-ui-fg-base"
        >
          <option value="">Всі</option>
          <option value="new">Нові</option>
          <option value="done">Опрацьовані</option>
        </select>
      </div>

      {error && (
        <Text size="small" className="px-6 pb-3 text-ui-fg-error">
          {error}
        </Text>
      )}

      {loading && leads.length === 0 ? (
        <Text className="px-6 py-4">Завантаження…</Text>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Створено</Table.HeaderCell>
              <Table.HeaderCell>Тема</Table.HeaderCell>
              <Table.HeaderCell>Клієнт</Table.HeaderCell>
              <Table.HeaderCell>Статус</Table.HeaderCell>
              <Table.HeaderCell>Дії</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {leads.map((lead) => (
              <Table.Row key={lead.id}>
                <Table.Cell>{new Date(lead.created_at).toLocaleString('uk-UA')}</Table.Cell>
                <Table.Cell className="py-2">
                  {TYPE_LABEL[lead.type]}
                  {lead.product_title && (
                    <Text size="small">
                      {lead.product_title} · {lead.product_handle}
                    </Text>
                  )}
                </Table.Cell>
                <Table.Cell className="py-2">
                  {lead.customer_name}
                  <Text size="small">
                    <a href={`tel:${lead.customer_phone}`}>{lead.customer_phone}</a>
                  </Text>
                </Table.Cell>
                <Table.Cell>
                  <Badge color={lead.status === 'new' ? 'orange' : 'green'}>
                    {lead.status === 'new' ? 'Нове' : 'Опрацьовано'}
                  </Badge>
                </Table.Cell>
                <Table.Cell>
                  <Button
                    variant="secondary"
                    size="small"
                    disabled={updatingId === lead.id}
                    onClick={() => changeStatus(lead.id, lead.status === 'new' ? 'done' : 'new')}
                  >
                    {lead.status === 'new' ? 'Опрацьовано' : 'Повернути в нові'}
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      {!loading && !error && leads.length === 0 && (
        <Text className="px-6 py-4">Звернень немає</Text>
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
  label: 'Звернення',
})

export default LeadsPage
