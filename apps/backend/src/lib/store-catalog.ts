import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { MedusaContainer } from '@medusajs/framework/types'

export type CatalogType = 'engine' | 'gearbox' | 'part'
export type StockStatus = 'available' | 'reserved' | 'sold'
export type Fuel = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'gas'
export type GearboxType = 'manual' | 'automatic' | 'robot' | 'cvt'
export type DriveType = 'fwd' | 'rwd' | 'awd'
export type CatalogSort = 'newest' | 'price-asc' | 'price-desc' | 'mileage-asc'

export const CATALOG_SORTS: CatalogSort[] = ['newest', 'price-asc', 'price-desc', 'mileage-asc']

export interface CompatibilityEntry {
  modification: string
  engineCode: string | null
  generation: string
  generationYears: string | null
  model: string
  make: string
}

export interface CompatibleMake {
  slug: string
  name: string
}

export interface CompatibleModel {
  makeSlug: string
  name: string
  yearFrom: number | null
  yearTo: number | null
}

/** Контракт картки для storefront (відповідає Product у src/lib/data/types.ts). */
export interface CatalogCard {
  id: string
  handle: string
  /** Унікальна частина адреси: код + інвентарний номер (handle), напр. cffb-eng-0002. */
  slug: string
  type: CatalogType
  status: StockStatus
  makeSlug: string
  makeName: string
  compatibleMakes: CompatibleMake[]
  compatibleModels: CompatibleModel[]
  engineCode: string
  /** Усі коди, за якими позицію можна знайти: двигун, КПП, OEM, інвентарний номер. */
  codes: string[]
  volumeCc: number
  fuel: Fuel | null
  powerHp: number | null
  mileageKm: number
  priceUah: number
  hasVideo: boolean
  videoUrl: string | null
  /** Фото з адмінки, головне — перше. */
  images: string[]
  /** Опис товару; null — якщо він порожній або лише повторює назву. */
  description: string | null
  inventoryNumber: string
  condition: string
  year: number
  donor: {
    make: string
    model: string
    year: number
    vin: string
    country: string
  }
  equipment: string[]
  gearbox?: { type: GearboxType; gears: number; drive: DriveType }
  partCategory?: string
  soldAt?: string
  reservedUntil?: string | null
  /** Коли позицію додано в каталог. */
  addedAt: string | null
}

export interface CatalogDetail extends CatalogCard {
  thumbnail: string | null
  warrantyMonths: number | null
  oemNumbers: string[]
  compatibility: CompatibilityEntry[]
}

export interface CatalogQuery {
  type?: CatalogType
  make?: string
  model?: string
  year?: number
  volumes: string[]
  fuels: Fuel[]
  priceFrom?: number
  priceTo?: number
  mileageTo?: number
  hasVideo: boolean
  inStockOnly: boolean
  sort: CatalogSort
  page: number
  perPage: number
  exclude?: string
  /** Пошук за кодом: частковий збіг без урахування регістру й розділювачів. */
  code?: string
  slug?: string
}

export interface CatalogResult {
  items: CatalogCard[]
  total: number
  page: number
  pageCount: number
}

export interface CatalogFacets {
  makes: CompatibleMake[]
  modelsByMake: Record<string, string[]>
  years: number[]
  /** Наявні об'єми, літри: ['1.6', '1.9']. */
  volumes: string[]
  /** Наявні поєднання об'єму й палива для форми підбору. */
  engines: Array<{ volume: string; fuel: Fuel }>
}

interface RawPrice {
  amount: number
  currency_code: string
}

interface RawVariant {
  id: string
  price_set?: { prices?: RawPrice[] }
}

interface RawStockItem {
  id: string
  inventory_number: string
  status: StockStatus
  reserved_until: string | Date | null
  sold_at: string | Date | null
  type: CatalogType
  condition: string | null
  donor_make: string | null
  donor_model: string | null
  donor_year: number | null
  donor_vin: string | null
  donor_country: string | null
  equipment: string[] | null
  engine_code: string | null
  volume_cc: number | null
  fuel: Fuel | null
  power_hp: number | null
  mileage_km: number | null
  warranty_months: number | null
  video_url: string | null
  gearbox_type: GearboxType | null
  gearbox_code: string | null
  gears_count: number | null
  drive_type: DriveType | null
  category: string | null
  oem_numbers: string[] | null
}

interface RawMake {
  name: string
}

interface RawModel {
  name: string
  make: RawMake | null
}

interface RawGeneration {
  name: string
  year_start: number | null
  year_end: number | null
  model: RawModel | null
}

interface RawModification {
  name: string
  engine_code: string | null
  generation: RawGeneration | null
}

interface RawProduct {
  id: string
  title: string
  handle: string
  description: string | null
  thumbnail: string | null
  created_at: string | Date | null
  images?: Array<{ url: string; rank?: number | null }>
  stock_item: RawStockItem | null
  vehicle_modifications: RawModification[]
  variants: RawVariant[]
}

const PRODUCT_FIELDS = [
  'id',
  'title',
  'handle',
  'description',
  'thumbnail',
  'created_at',
  'images.url',
  'images.rank',
  'stock_item.*',
  'variants.*',
  'variants.price_set.prices.*',
  'vehicle_modifications.*',
  'vehicle_modifications.generation.*',
  'vehicle_modifications.generation.model.*',
  'vehicle_modifications.generation.model.make.*',
]

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Код для порівняння: «03L 145-702» → «03l145702». */
function normalizeCode(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

export function extractUahPrice(variants: RawVariant[] | undefined): number | null {
  const price = variants?.[0]?.price_set?.prices?.find((p) => p.currency_code === 'uah')
  return price ? price.amount : null
}

function toIso(value: string | Date | null | undefined): string | null {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function buildCompatibility(modifications: RawModification[]): CompatibilityEntry[] {
  return modifications.map((modification) => {
    const generation = modification.generation
    const hasYears =
      generation !== null && (generation.year_start !== null || generation.year_end !== null)
    return {
      modification: modification.name,
      engineCode: modification.engine_code,
      generation: generation?.name ?? '',
      generationYears: hasYears
        ? `${generation.year_start ?? ''}–${generation.year_end ?? ''}`
        : null,
      model: generation?.model?.name ?? '',
      make: generation?.model?.make?.name ?? '',
    }
  })
}

function collectCompatibleMakes(modifications: RawModification[]): CompatibleMake[] {
  const map = new Map<string, string>()
  for (const modification of modifications) {
    const name = modification.generation?.model?.make?.name
    if (name) map.set(slugify(name), name)
  }
  return [...map].map(([slug, name]) => ({ slug, name }))
}

function collectCompatibleModels(modifications: RawModification[]): CompatibleModel[] {
  const models: CompatibleModel[] = []
  const seen = new Set<string>()
  for (const modification of modifications) {
    const generation = modification.generation
    const modelName = generation?.model?.name
    const makeName = generation?.model?.make?.name
    if (!generation || !modelName || !makeName) continue
    const entry: CompatibleModel = {
      makeSlug: slugify(makeName),
      name: modelName,
      yearFrom: generation.year_start,
      yearTo: generation.year_end,
    }
    const key = `${entry.makeSlug}|${entry.name}|${entry.yearFrom ?? ''}|${entry.yearTo ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)
    models.push(entry)
  }
  return models
}

function meaningfulDescription(product: RawProduct): string | null {
  const text = product.description?.trim()
  return text && text !== product.title.trim() ? text : null
}

function collectImages(product: RawProduct): string[] {
  const urls = [...(product.images ?? [])]
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
    .map((image) => image.url)
  return [...new Set(product.thumbnail ? [product.thumbnail, ...urls] : urls)]
}

/** Перетворює рядок Medusa у картку каталогу; null — якщо товар без складської позиції. */
export function toCatalogCard(product: RawProduct): CatalogCard | null {
  const stock = product.stock_item
  if (!stock) return null

  const modifications = product.vehicle_modifications ?? []
  const compatibleMakes = collectCompatibleMakes(modifications)
  const compatibleModels = collectCompatibleModels(modifications)
  const primaryMake = compatibleMakes[0] ?? {
    slug: stock.donor_make ? slugify(stock.donor_make) : 'other',
    name: stock.donor_make ?? 'Інше',
  }
  const priceKopiykas = extractUahPrice(product.variants)
  const soldAt = toIso(stock.sold_at)
  const reservedUntil = toIso(stock.reserved_until)
  const code =
    stock.engine_code ?? stock.gearbox_code ?? stock.oem_numbers?.[0] ?? stock.inventory_number

  return {
    id: product.id,
    handle: product.handle,
    slug: [slugify(code), product.handle].filter(Boolean).join('-'),
    type: stock.type,
    status: stock.status,
    makeSlug: primaryMake.slug,
    makeName: primaryMake.name,
    compatibleMakes: compatibleMakes.length > 0 ? compatibleMakes : [primaryMake],
    compatibleModels,
    engineCode: code,
    codes: [
      stock.engine_code,
      stock.gearbox_code,
      ...(stock.oem_numbers ?? []),
      stock.inventory_number,
    ].filter((value): value is string => Boolean(value)),
    volumeCc: stock.volume_cc ?? 0,
    fuel: stock.fuel,
    powerHp: stock.power_hp,
    mileageKm: stock.mileage_km ?? 0,
    priceUah: priceKopiykas === null ? 0 : Math.round(priceKopiykas / 100),
    hasVideo: Boolean(stock.video_url),
    videoUrl: stock.video_url,
    images: collectImages(product),
    description: meaningfulDescription(product),
    inventoryNumber: stock.inventory_number,
    condition: stock.condition ?? '',
    year: stock.donor_year ?? compatibleModels[0]?.yearFrom ?? 0,
    donor: {
      make: stock.donor_make ?? primaryMake.name,
      model: stock.donor_model ?? '',
      year: stock.donor_year ?? 0,
      vin: stock.donor_vin ?? '—',
      country: stock.donor_country ?? '—',
    },
    equipment: stock.equipment ?? [],
    gearbox: stock.gearbox_type
      ? {
          type: stock.gearbox_type,
          gears: stock.gears_count ?? 0,
          drive: stock.drive_type ?? 'fwd',
        }
      : undefined,
    partCategory: stock.category ?? undefined,
    soldAt: soldAt ? soldAt.slice(0, 10) : undefined,
    reservedUntil,
    addedAt: toIso(product.created_at),
  }
}

export function toCatalogDetail(product: RawProduct): CatalogDetail | null {
  const card = toCatalogCard(product)
  if (!card || !product.stock_item) return null
  return {
    ...card,
    thumbnail: product.thumbnail,
    warrantyMonths: product.stock_item.warranty_months,
    oemNumbers: product.stock_item.oem_numbers ?? [],
    compatibility: buildCompatibility(product.vehicle_modifications ?? []),
  }
}

interface GraphQuery {
  graph: <T extends string>(input: {
    entity: T
    fields: string[]
    filters?: Record<string, unknown>
    pagination?: { take?: number; skip?: number }
  }) => Promise<{ data: unknown[] }>
}

/** Завантажує всі товари зі складськими позиціями та сумісністю. */
export async function loadCatalogProducts(container: MedusaContainer): Promise<RawProduct[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as GraphQuery
  const result = await query.graph({
    entity: 'product',
    fields: PRODUCT_FIELDS,
    pagination: { take: 5000, skip: 0 },
  })
  return (result.data as unknown as RawProduct[]).filter((product) => product.stock_item !== null)
}

/** Завантажує один товар за handle (або id виду prod_…). */
export async function loadCatalogProduct(
  container: MedusaContainer,
  id: string
): Promise<RawProduct | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as GraphQuery
  let result = await query.graph({
    entity: 'product',
    fields: PRODUCT_FIELDS,
    filters: { handle: id },
  })
  if (result.data.length === 0 && id.startsWith('prod_')) {
    result = await query.graph({
      entity: 'product',
      fields: PRODUCT_FIELDS,
      filters: { id },
    })
  }
  return (result.data[0] as unknown as RawProduct | undefined) ?? null
}

export function loadCatalogCards(container: MedusaContainer): Promise<CatalogCard[]> {
  return loadCatalogProducts(container).then((products) =>
    products.map(toCatalogCard).filter((card): card is CatalogCard => card !== null)
  )
}

function matchesCard(card: CatalogCard, query: CatalogQuery): boolean {
  if (query.type && card.type !== query.type) return false
  if (query.exclude && (card.id === query.exclude || card.handle === query.exclude)) return false

  if (query.slug && card.slug !== query.slug) return false

  if (query.code) {
    const code = normalizeCode(query.code)
    if (!code || !card.codes.some((entry) => normalizeCode(entry).includes(code))) return false
  }

  if (query.make) {
    const hasMake =
      card.compatibleMakes.some((make) => make.slug === query.make) || card.makeSlug === query.make
    if (!hasMake) return false
  }

  if (query.model) {
    const model = query.model
    const hasModel =
      card.compatibleModels.length > 0
        ? card.compatibleModels.some(
            (entry) => entry.name === model && (!query.make || entry.makeSlug === query.make)
          )
        : card.donor.model === model
    if (!hasModel) return false
  }

  if (query.year) {
    const year = query.year
    const hasYear =
      card.compatibleModels.length > 0
        ? card.compatibleModels.some(
            (entry) =>
              entry.yearFrom !== null &&
              entry.yearTo !== null &&
              year >= entry.yearFrom &&
              year <= entry.yearTo &&
              (!query.make || entry.makeSlug === query.make)
          )
        : card.year === year
    if (!hasYear) return false
  }

  if (query.volumes.length > 0) {
    const liters = card.volumeCc / 1000
    if (!query.volumes.some((volume) => Math.abs(liters - Number.parseFloat(volume)) < 0.05)) {
      return false
    }
  }

  if (query.fuels.length > 0 && (!card.fuel || !query.fuels.includes(card.fuel))) return false
  if (query.priceFrom && card.priceUah < query.priceFrom) return false
  if (query.priceTo && card.priceUah > query.priceTo) return false
  if (query.mileageTo && card.mileageKm > query.mileageTo * 1000) return false
  if (query.hasVideo && !card.hasVideo) return false
  if (query.inStockOnly && card.status !== 'available') return false

  return true
}

/** Невідомий пробіг (0) — у кінці, а не перед справді малим. */
function mileageOrder(card: CatalogCard): number {
  return card.mileageKm > 0 ? card.mileageKm : Number.MAX_SAFE_INTEGER
}

function sortCards(cards: CatalogCard[], sort: CatalogSort): CatalogCard[] {
  const sorted = [...cards]
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.priceUah - b.priceUah)
    case 'price-desc':
      return sorted.sort((a, b) => b.priceUah - a.priceUah)
    case 'mileage-asc':
      return sorted.sort((a, b) => mileageOrder(a) - mileageOrder(b))
    case 'newest':
    default:
      // Імпортовані разом мають однакову дату: спершу новіші авто
      return sorted.sort(
        (a, b) =>
          (b.addedAt ?? '').localeCompare(a.addedAt ?? '') ||
          b.year - a.year ||
          a.priceUah - b.priceUah
      )
  }
}

export function queryCatalog(cards: CatalogCard[], query: CatalogQuery): CatalogResult {
  const matched = sortCards(
    cards.filter((card) => matchesCard(card, query)),
    query.sort
  )
  const pageCount = Math.max(1, Math.ceil(matched.length / query.perPage))
  const page = Math.min(Math.max(query.page, 1), pageCount)
  const start = (page - 1) * query.perPage

  return {
    items: matched.slice(start, start + query.perPage),
    total: matched.length,
    page,
    pageCount,
  }
}

export function buildFacets(cards: CatalogCard[]): CatalogFacets {
  const makes = new Map<string, string>()
  const modelsByMake = new Map<string, Set<string>>()
  const years = new Set<number>()
  const volumes = new Set<string>()
  const engines = new Map<string, { volume: string; fuel: Fuel }>()

  for (const card of cards) {
    if (card.volumeCc > 0) {
      const volume = (card.volumeCc / 1000).toFixed(1)
      volumes.add(volume)
      if (card.fuel) engines.set(`${volume}|${card.fuel}`, { volume, fuel: card.fuel })
    }

    for (const make of card.compatibleMakes) {
      makes.set(make.slug, make.name)
      if (!modelsByMake.has(make.slug)) modelsByMake.set(make.slug, new Set())
    }
    if (card.compatibleMakes.length === 0) {
      makes.set(card.makeSlug, card.makeName)
    }

    for (const model of card.compatibleModels) {
      const bucket = modelsByMake.get(model.makeSlug) ?? new Set<string>()
      bucket.add(model.name)
      modelsByMake.set(model.makeSlug, bucket)
      if (model.yearFrom !== null && model.yearTo !== null) {
        for (let year = model.yearFrom; year <= model.yearTo; year += 1) years.add(year)
      }
    }

    if (card.compatibleModels.length === 0 && card.year > 0) {
      years.add(card.year)
    }
  }

  return {
    makes: [...makes]
      .map(([slug, name]) => ({ slug, name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    modelsByMake: Object.fromEntries(
      [...modelsByMake].map(([slug, set]) => [slug, [...set].sort((a, b) => a.localeCompare(b))])
    ),
    years: [...years].sort((a, b) => b - a),
    volumes: [...volumes].sort((a, b) => Number(a) - Number(b)),
    engines: [...engines.values()].sort(
      (a, b) => Number(a.volume) - Number(b.volume) || a.fuel.localeCompare(b.fuel)
    ),
  }
}

function firstValue(value: unknown): string | undefined {
  if (typeof value === 'string') return value || undefined
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0] || undefined
  return undefined
}

function listValues(value: unknown): string[] {
  const raw = Array.isArray(value) ? value : value === undefined ? [] : [value]
  return raw
    .flatMap((entry) => (typeof entry === 'string' ? entry.split(',') : []))
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function positiveInt(value: unknown): number | undefined {
  const raw = firstValue(value)
  if (!raw) return undefined
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

const TYPES: CatalogType[] = ['engine', 'gearbox', 'part']
const FUELS: Fuel[] = ['petrol', 'diesel', 'hybrid', 'electric', 'gas']

/** Парсить query-параметри маршруту /store/catalog (імена збігаються з фільтрами storefront). */
export function parseCatalogQuery(raw: Record<string, unknown>): CatalogQuery {
  const typeValue = firstValue(raw.type)
  const type =
    typeValue && (TYPES as string[]).includes(typeValue) ? (typeValue as CatalogType) : undefined
  const sortValue = firstValue(raw.sort)
  const sort =
    sortValue && (CATALOG_SORTS as string[]).includes(sortValue)
      ? (sortValue as CatalogSort)
      : 'newest'

  return {
    type,
    make: firstValue(raw.make),
    model: firstValue(raw.model),
    year: positiveInt(raw.year),
    volumes: listValues(raw.volume),
    fuels: listValues(raw.fuel).filter((value): value is Fuel =>
      (FUELS as string[]).includes(value)
    ),
    priceFrom: positiveInt(raw.priceFrom),
    priceTo: positiveInt(raw.priceTo),
    mileageTo: positiveInt(raw.mileageTo),
    hasVideo: firstValue(raw.video) === '1',
    inStockOnly: firstValue(raw.stock) === '1',
    sort,
    page: positiveInt(raw.page) ?? 1,
    perPage: positiveInt(raw.perPage) ?? 6,
    exclude: firstValue(raw.exclude),
    code: firstValue(raw.code),
    slug: firstValue(raw.slug),
  }
}
