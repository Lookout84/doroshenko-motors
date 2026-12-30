export const SEARCH_INDEX = 'catalog'

export type SearchType = 'engine' | 'gearbox' | 'part'
export type SearchStatus = 'available' | 'reserved' | 'sold'

export interface CatalogSearchDocument {
  id: string
  handle: string
  title: string
  spec: string | null
  type: SearchType
  status: SearchStatus
  inventory_number: string
  donor_make: string | null
  donor_model: string | null
  engine_code: string | null
  gearbox_code: string | null
  price_uah: number | null
}

export interface SearchResultItem {
  handle: string
  title: string
  spec: string | null
  type: SearchType
  status: SearchStatus
  inventory_number: string
  price_uah: number | null
}

interface RawPrice {
  amount: number
  currency_code: string
}

interface RawVariant {
  price_set?: { prices?: RawPrice[] }
}

interface RawProduct {
  handle: string
  title: string
  variants?: RawVariant[]
}

// Рядок query.graph для stock_item, зв'язаного з товаром.
export interface CatalogRow {
  id: string
  inventory_number: string
  status: SearchStatus
  type: SearchType
  condition: string | null
  donor_make: string | null
  donor_model: string | null
  donor_year: number | null
  engine_code: string | null
  volume_cc: number | null
  fuel: string | null
  power_hp: number | null
  gearbox_type: string | null
  gearbox_code: string | null
  gears_count: number | null
  category: string | null
  product: RawProduct
}

export async function createSearchClient() {
  // meilisearch — ESM-пакет, а backend збирається у CJS, тому динамічний import.
  const { Meilisearch } = await import('meilisearch')
  const host = process.env.MEILISEARCH_HOST ?? 'http://localhost:7700'
  const apiKey = process.env.MEILISEARCH_API_KEY ?? ''
  return new Meilisearch({ host, apiKey })
}

function extractUahPrice(variants?: RawVariant[]): number | null {
  const price = variants?.[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')
  return price ? price.amount : null
}

function buildSpec(row: CatalogRow): string | null {
  if (row.type === 'engine') {
    const parts = [
      row.engine_code,
      row.volume_cc ? `${(row.volume_cc / 1000).toFixed(1)} л` : null,
      row.fuel,
      row.power_hp ? `${row.power_hp} к.с.` : null,
    ]
    return parts.filter(Boolean).join(' • ') || null
  }
  if (row.type === 'gearbox') {
    const parts = [
      row.gearbox_code,
      row.gearbox_type,
      row.gears_count ? `${row.gears_count}-ст.` : null,
    ]
    return parts.filter(Boolean).join(' • ') || null
  }
  return row.category ?? null
}

export function toSearchDocuments(rows: CatalogRow[]): CatalogSearchDocument[] {
  return rows.map((row) => ({
    id: row.id,
    handle: row.product.handle,
    title: row.product.title,
    spec: buildSpec(row),
    type: row.type,
    status: row.status,
    inventory_number: row.inventory_number,
    donor_make: row.donor_make,
    donor_model: row.donor_model,
    engine_code: row.engine_code,
    gearbox_code: row.gearbox_code,
    price_uah: extractUahPrice(row.product.variants),
  }))
}

export async function syncSearchIndex(documents: CatalogSearchDocument[]): Promise<void> {
  const client = await createSearchClient()
  const index = client.index(SEARCH_INDEX)

  const filterable = await index.updateFilterableAttributes(['type', 'status'])
  await client.tasks.waitForTask(filterable.taskUid)

  const searchable = await index.updateSearchableAttributes([
    'title',
    'spec',
    'inventory_number',
    'donor_make',
    'donor_model',
    'engine_code',
    'gearbox_code',
  ])
  await client.tasks.waitForTask(searchable.taskUid)

  const deletion = await index.deleteAllDocuments()
  await client.tasks.waitForTask(deletion.taskUid)

  const addition = await index.addDocuments(documents)
  await client.tasks.waitForTask(addition.taskUid)
}

export async function searchCatalog(
  q: string,
  options?: { type?: SearchType; limit?: number }
): Promise<{ items: SearchResultItem[]; count: number }> {
  const client = await createSearchClient()
  const index = client.index(SEARCH_INDEX)
  const filter = options?.type ? [`type = ${options.type}`] : undefined

  const result = await index.search<CatalogSearchDocument>(q, {
    limit: options?.limit ?? 20,
    ...(filter ? { filter } : {}),
  })

  const items: SearchResultItem[] = result.hits.map((hit) => ({
    handle: hit.handle,
    title: hit.title,
    spec: hit.spec,
    type: hit.type,
    status: hit.status,
    inventory_number: hit.inventory_number,
    price_uah: hit.price_uah,
  }))

  return { items, count: result.estimatedTotalHits ?? result.hits.length }
}
