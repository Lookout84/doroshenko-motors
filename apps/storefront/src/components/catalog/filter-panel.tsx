'use client'

import { useEffect, useId, useState } from 'react'
import { uk } from '@/i18n/uk'
import type { CatalogFacetsDto } from '@/lib/api'
import { cn } from '@/lib/cn'
import { toCatalogParams } from '@/lib/catalog-query'
import type { Fuel } from '@/lib/data/types'
import { FUEL_OPTIONS, hasAnyFilter, type CatalogFilters } from '@/lib/filters'
import { interpolate, plural } from '@/lib/format'
import { STORE_HEADERS, storeUrl } from '@/lib/medusa/config'

const FIELD =
  'h-12 w-full appearance-none rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink'
const LABEL = 'text-[13px] text-muted'

function Chevron() {
  return (
    <svg
      width="12"
      height="8"
      viewBox="0 0 12 8"
      aria-hidden="true"
      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink"
    >
      <path
        d="M1 1l5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className={cn(LABEL, 'mb-1 block')}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={FIELD}
        >
          {children}
        </select>
        <Chevron />
      </div>
    </div>
  )
}

function CheckboxRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-[18px] w-[18px] shrink-0 accent-ink"
      />
      <label htmlFor={id} className="text-[15px] text-ink">
        {label}
      </label>
    </div>
  )
}

function SwitchRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span id={`${id}-label`} className="text-[15px] text-ink">
        {label}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full border transition-colors',
          checked ? 'border-ink bg-ink' : 'border-field-border bg-placeholder'
        )}
      >
        <span
          className={cn(
            'absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all',
            checked ? 'left-[26px] bg-white' : 'left-1 bg-card'
          )}
        />
      </button>
    </div>
  )
}

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-11 rounded-[22px] border px-4 text-[14px] font-medium transition-colors',
        active ? 'border-ink bg-ink text-white' : 'border-field-border bg-card text-ink'
      )}
    >
      {children}
    </button>
  )
}

interface FilterPanelProps {
  variant: 'sidebar' | 'sheet'
  filters: CatalogFilters
  facets: CatalogFacetsDto
  /** Кількість збігів для поточних (застосованих) фільтрів — з серверної сторінки. */
  initialCount: number
  onApply: (next: CatalogFilters) => void
  onReset: () => void
  /** Викликається у шторці після застосування, щоб закрити її. */
  onApplied?: () => void
}

/**
 * Єдина логіка фільтрів для сайдбара й мобільної шторки.
 * Компонент контрольований ззовні лише початковим станом: батько передає
 * `key={buildQuery(filters)}`, тому при зміні URL чернетка перестворюється.
 * Опції селектів приходять із бекенду, а кількість збігів для чернетки
 * запитується у /store/catalog (perPage=1) з дебаунсом.
 */
export function FilterPanel({
  variant,
  filters,
  facets,
  initialCount,
  onApply,
  onReset,
  onApplied,
}: FilterPanelProps) {
  const baseId = useId()
  const [draft, setDraft] = useState<CatalogFilters>(filters)
  const [draftCount, setDraftCount] = useState(initialCount)

  const makes = facets.makes
  const models = draft.make ? (facets.modelsByMake[draft.make] ?? []) : []
  const years = facets.years

  useEffect(() => {
    const controller = new AbortController()
    const params = toCatalogParams(draft, { perPage: 1, page: 1 })
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(storeUrl('/store/catalog', params), {
          headers: STORE_HEADERS,
          signal: controller.signal,
        })
        if (!response.ok) return
        const data = (await response.json()) as { total: number }
        if (!controller.signal.aborted) setDraftCount(data.total)
      } catch {
        // Запит скасовано або бекенд недоступний — лишаємо попередній лічильник
      }
    }, 200)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [draft])

  function update(patch: Partial<CatalogFilters>) {
    setDraft((prev) => ({ ...prev, ...patch, page: 1 }))
  }

  function apply() {
    onApply({ ...draft, page: 1 })
    onApplied?.()
  }

  function toggleFuel(fuel: Fuel) {
    update({
      fuels: draft.fuels.includes(fuel)
        ? draft.fuels.filter((entry) => entry !== fuel)
        : [...draft.fuels, fuel],
    })
  }

  function toggleVolume(volume: string) {
    update({
      volumes: draft.volumes.includes(volume)
        ? draft.volumes.filter((entry) => entry !== volume)
        : [...draft.volumes, volume],
    })
  }

  const isSidebar = variant === 'sidebar'
  // Пошук за кодом охоплює всі розділи, тому «позиції», а не «двигуни»
  const word = plural(
    draftCount,
    draft.code ? uk.catalog.foundWord[filters.type] : uk.catalog.showWord[filters.type]
  )
  const showLabel = interpolate(uk.catalog.showByType[filters.type], {
    count: draftCount,
    word,
  })

  const body = (
    <div className={cn('flex flex-col', isSidebar ? 'gap-[18px]' : 'gap-6')}>
      <SelectField
        id={`${baseId}-make`}
        label={uk.filters.make}
        value={draft.make ?? ''}
        onChange={(value) => update({ make: value || undefined, model: undefined, vin: undefined })}
      >
        <option value="">{uk.filters.allMakes}</option>
        {makes.map((make) => (
          <option key={make.slug} value={make.slug}>
            {make.name}
          </option>
        ))}
      </SelectField>

      <SelectField
        id={`${baseId}-model`}
        label={uk.filters.model}
        value={draft.model ?? ''}
        onChange={(value) => update({ model: value || undefined })}
      >
        <option value="">{uk.filters.allModels}</option>
        {models.map((model) => (
          <option key={model} value={model}>
            {model}
          </option>
        ))}
      </SelectField>

      <SelectField
        id={`${baseId}-year`}
        label={uk.filters.year}
        value={draft.year ? String(draft.year) : ''}
        onChange={(value) => update({ year: value ? Number(value) : undefined })}
      >
        <option value="">{uk.filters.any}</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </SelectField>

      {/* У КПП і запчастин немає об'єму й палива — не показуємо порожні фільтри */}
      {facets.volumes.length > 0 &&
        (isSidebar ? (
          <SelectField
            id={`${baseId}-volume`}
            label={uk.filters.volume}
            value={draft.volumes[0] ?? ''}
            onChange={(value) => update({ volumes: value ? [value] : [] })}
          >
            <option value="">{uk.filters.any}</option>
            {facets.volumes.map((volume) => (
              <option key={volume} value={volume}>
                {volume} л
              </option>
            ))}
          </SelectField>
        ) : (
          <fieldset>
            <legend className={cn(LABEL, 'mb-2')}>{uk.filters.volume}</legend>
            <div className="flex flex-wrap gap-2">
              {facets.volumes.map((volume) => (
                <Chip
                  key={volume}
                  active={draft.volumes.includes(volume)}
                  onClick={() => toggleVolume(volume)}
                >
                  {volume} л
                </Chip>
              ))}
            </div>
          </fieldset>
        ))}

      {facets.engines.length > 0 &&
        (isSidebar ? (
          <fieldset className="flex flex-col gap-2.5">
            <legend className={cn(LABEL, 'mb-1')}>{uk.filters.fuel}</legend>
            {FUEL_OPTIONS.map((fuel) => (
              <CheckboxRow
                key={fuel}
                id={`${baseId}-fuel-${fuel}`}
                label={uk.filters.fuels[fuel]}
                checked={draft.fuels.includes(fuel)}
                onChange={() => toggleFuel(fuel)}
              />
            ))}
          </fieldset>
        ) : (
          <fieldset>
            <legend className={cn(LABEL, 'mb-2')}>{uk.filters.fuel}</legend>
            <div className="flex flex-wrap gap-2">
              {FUEL_OPTIONS.map((fuel) => (
                <Chip
                  key={fuel}
                  active={draft.fuels.includes(fuel)}
                  onClick={() => toggleFuel(fuel)}
                >
                  {uk.filters.fuels[fuel]}
                </Chip>
              ))}
            </div>
          </fieldset>
        ))}

      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label htmlFor={`${baseId}-price-from`} className={cn(LABEL, 'mb-1 block')}>
            {uk.filters.priceFrom}
          </label>
          <input
            id={`${baseId}-price-from`}
            type="number"
            inputMode="numeric"
            min={0}
            value={draft.priceFrom ?? ''}
            onChange={(event) =>
              update({ priceFrom: event.target.value ? Number(event.target.value) : undefined })
            }
            className={cn(FIELD, 'text-right')}
          />
        </div>
        <div className="flex-1">
          <label htmlFor={`${baseId}-price-to`} className={cn(LABEL, 'mb-1 block')}>
            {uk.filters.priceTo}
          </label>
          <input
            id={`${baseId}-price-to`}
            type="number"
            inputMode="numeric"
            min={0}
            value={draft.priceTo ?? ''}
            onChange={(event) =>
              update({ priceTo: event.target.value ? Number(event.target.value) : undefined })
            }
            className={cn(FIELD, 'text-right')}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${baseId}-mileage`} className={cn(LABEL, 'mb-1 block')}>
          {uk.filters.mileageTo}
        </label>
        <input
          id={`${baseId}-mileage`}
          type="number"
          inputMode="numeric"
          min={0}
          value={draft.mileageTo ?? ''}
          onChange={(event) =>
            update({ mileageTo: event.target.value ? Number(event.target.value) : undefined })
          }
          className={cn(FIELD, 'text-right')}
        />
      </div>

      {isSidebar ? (
        <div className="flex flex-col gap-2.5">
          <CheckboxRow
            id={`${baseId}-video`}
            label={uk.filters.hasVideo}
            checked={draft.hasVideo}
            onChange={(checked) => update({ hasVideo: checked })}
          />
          <CheckboxRow
            id={`${baseId}-stock`}
            label={uk.filters.inStockOnly}
            checked={draft.inStockOnly}
            onChange={(checked) => update({ inStockOnly: checked })}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4 pt-2">
          <SwitchRow
            id={`${baseId}-video`}
            label={uk.filters.hasVideo}
            checked={draft.hasVideo}
            onChange={(checked) => update({ hasVideo: checked })}
          />
          <SwitchRow
            id={`${baseId}-stock`}
            label={uk.filters.inStockOnly}
            checked={draft.inStockOnly}
            onChange={(checked) => update({ inStockOnly: checked })}
          />
        </div>
      )}

      {isSidebar && (
        <div className="flex flex-col gap-3 pt-1">
          <button
            type="button"
            onClick={apply}
            className="min-h-12 w-full rounded-btn bg-accent px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-[#ff6f3c]"
          >
            {showLabel}
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={!hasAnyFilter(filters)}
            className="min-h-11 text-[14px] font-medium text-muted underline underline-offset-4 hover:text-ink disabled:opacity-50"
          >
            {uk.catalog.resetFilters}
          </button>
        </div>
      )}
    </div>
  )

  if (isSidebar) {
    return body
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{body}</div>
      <div className="flex gap-3 border-t border-line bg-card p-4">
        <button
          type="button"
          onClick={onReset}
          className="min-h-12 flex-1 rounded-btn border border-field-border px-4 text-[15px] font-semibold text-ink"
        >
          {uk.common.reset}
        </button>
        <button
          type="button"
          onClick={apply}
          className="min-h-12 flex-[2] rounded-btn bg-accent px-4 text-[15px] font-semibold text-ink"
        >
          {showLabel}
        </button>
      </div>
    </div>
  )
}
