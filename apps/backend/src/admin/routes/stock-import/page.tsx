import { defineRouteConfig } from '@medusajs/admin-sdk'
import { Button, Container, Heading, Table, Text, Textarea } from '@medusajs/ui'
import { useRef, useState } from 'react'

interface ImportResult {
  imported: number
  skipped: Array<{ inventory_number: string; reason: string }>
}

const CSV_COLUMNS = [
  'inventory_number',
  'type',
  'title',
  'price_uah',
  'condition',
  'donor_make',
  'donor_model',
  'donor_year',
  'engine_code',
  'volume_cc',
  'fuel',
  'power_hp',
  'mileage_km',
  'warranty_months',
  'gearbox_type',
  'gearbox_code',
  'gears_count',
  'drive_type',
  'category',
  'oem_numbers',
  'compat_engine_codes',
]

const StockImportPage = () => {
  const [csv, setCsv] = useState('')
  const [fileName, setFileName] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setError(null)
    setResult(null)
    setCsv(await file.text())
  }

  async function handleImport() {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const response = await fetch('/admin/stock-items/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ csv }),
      })
      const body = (await response.json()) as ImportResult & { message?: string }
      if (response.ok) {
        setResult(body)
        setCsv('')
        setFileName(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      } else {
        setError(body.message ?? 'Не вдалося імпортувати файл')
      }
    } catch {
      setError('Не вдалося імпортувати файл')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Імпорт складу з CSV</Heading>
        <Text size="small" className="mt-2 text-ui-fg-subtle">
          Колонки: {CSV_COLUMNS.join(', ')}. Ціна — у гривнях; списки (oem_numbers,
          compat_engine_codes) — через «;». Позиції з наявним інвентарним номером пропускаються.
        </Text>
      </div>

      <div className="space-y-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="text-sm"
          />
          {fileName && (
            <Text size="small" className="text-ui-fg-subtle">
              Обрано: {fileName}
            </Text>
          )}
        </div>

        <div>
          <Text size="small" className="mb-1 font-medium">
            …або вставте CSV вручну
          </Text>
          <Textarea
            value={csv}
            onChange={(event) => setCsv(event.target.value)}
            rows={8}
            placeholder={`${CSV_COLUMNS.join(',')}\nENG-1001,engine,Двигун 2.0 TDI,45000,Перевірений,Volkswagen,Passat,2013,CFFB,1968,diesel,140,..`}
            className="font-mono text-xs"
          />
        </div>

        <Button variant="primary" onClick={handleImport} disabled={loading || csv.trim() === ''}>
          {loading ? 'Імпорт…' : 'Імпортувати'}
        </Button>

        {error && (
          <Text size="small" className="text-ui-fg-error">
            {error}
          </Text>
        )}

        {result && (
          <div className="space-y-3">
            <Text size="small" className="font-medium">
              Імпортовано позицій: {result.imported}
            </Text>

            {result.skipped.length > 0 && (
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Пропущено</Table.HeaderCell>
                    <Table.HeaderCell>Причина</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {result.skipped.map((skip) => (
                    <Table.Row key={skip.inventory_number}>
                      <Table.Cell>{skip.inventory_number}</Table.Cell>
                      <Table.Cell>{skip.reason}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            )}
          </div>
        )}
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: 'Імпорт складу',
})

export default StockImportPage
