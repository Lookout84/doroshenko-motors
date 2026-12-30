'use client'

import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import { uk } from '@/i18n/uk'
import type { CatalogFacetsDto } from '@/lib/api'
import { cn } from '@/lib/cn'
import { interpolate } from '@/lib/format'
import { makeFromVin, normalizeVin } from '@/lib/vin'

type FinderTab = 'car' | 'vin' | 'code'

interface EngineFinderFormProps {
  facets: CatalogFacetsDto
}

const TABS: Array<{ id: FinderTab; label: string }> = [
  { id: 'car', label: uk.home.finder.tabs.car },
  { id: 'vin', label: uk.home.finder.tabs.vin },
  { id: 'code', label: uk.home.finder.tabs.code },
]

const FIELD =
  'mt-1 h-12 w-full rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink'
const LABEL = 'block text-[13px] text-muted'

/** Форма підбору двигуна у hero: вкладки «За авто / За VIN / За кодом». */
export function EngineFinderForm({ facets }: EngineFinderFormProps) {
  const router = useRouter()
  const baseId = useId()
  const [tab, setTab] = useState<FinderTab>('car')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [engine, setEngine] = useState('')
  const [vin, setVin] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const models = make ? (facets.modelsByMake[make] ?? []) : []

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (tab === 'car') {
      if (make) params.set('make', make)
      if (model) params.set('model', model)
      if (year) params.set('year', year)
      if (engine) {
        const [volume, fuel] = engine.split('|')
        if (volume) params.set('volume', volume)
        if (fuel) params.set('fuel', fuel)
      }
    } else if (tab === 'vin') {
      const normalized = normalizeVin(vin)
      if (!normalized) {
        setError(uk.home.finder.errors.vin)
        return
      }
      params.set('vin', normalized)
      const vinMake = makeFromVin(normalized)
      if (vinMake) params.set('make', vinMake.slug)
    } else {
      if (!/[\p{L}\p{N}]/u.test(code)) {
        setError(uk.home.finder.errors.code)
        return
      }
      params.set('code', code.trim())
    }
    router.push(params.size > 0 ? `/dviguny?${params.toString()}` : '/dviguny')
  }

  return (
    <div className="rounded-panel bg-card p-6 md:p-8">
      <div role="tablist" aria-label={uk.home.finder.title} className="flex gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`${baseId}-panel`}
            onClick={() => {
              setTab(item.id)
              setError(null)
            }}
            className={cn(
              'min-h-11 flex-1 rounded-btn border px-3 text-[13px] font-semibold transition-colors',
              tab === item.id
                ? 'border-ink bg-ink text-white'
                : 'border-field-border bg-card text-ink hover:border-ink'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <h2 className="mt-6 text-[32px] leading-none text-ink">{uk.home.finder.title}</h2>

      <form
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${tab}`}
        onSubmit={handleSubmit}
        className="mt-5"
      >
        {tab === 'car' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${baseId}-make`} className={LABEL}>
                {uk.home.finder.fields.make}
              </label>
              <select
                id={`${baseId}-make`}
                className={FIELD}
                value={make}
                onChange={(event) => {
                  setMake(event.target.value)
                  setModel('')
                }}
              >
                <option value="">{uk.home.finder.placeholders.make}</option>
                {facets.makes.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${baseId}-model`} className={LABEL}>
                {uk.home.finder.fields.model}
              </label>
              <select
                id={`${baseId}-model`}
                className={FIELD}
                value={model}
                onChange={(event) => setModel(event.target.value)}
                disabled={models.length === 0}
              >
                <option value="">{uk.home.finder.placeholders.model}</option>
                {models.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${baseId}-year`} className={LABEL}>
                {uk.home.finder.fields.year}
              </label>
              <select
                id={`${baseId}-year`}
                className={FIELD}
                value={year}
                onChange={(event) => setYear(event.target.value)}
              >
                <option value="">{uk.home.finder.placeholders.year}</option>
                {facets.years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${baseId}-engine`} className={LABEL}>
                {uk.home.finder.fields.engine}
              </label>
              <select
                id={`${baseId}-engine`}
                className={FIELD}
                value={engine}
                onChange={(event) => setEngine(event.target.value)}
              >
                <option value="">{uk.home.finder.placeholders.engine}</option>
                {facets.engines.map((item) => {
                  const value = `${item.volume}|${item.fuel}`
                  return (
                    <option key={value} value={value}>
                      {interpolate(uk.home.finder.engineOption, {
                        volume: item.volume,
                        fuel: uk.filters.fuels[item.fuel].toLowerCase(),
                      })}
                    </option>
                  )
                })}
              </select>
            </div>
          </div>
        )}

        {tab === 'vin' && (
          <div>
            <label htmlFor={`${baseId}-vin`} className={LABEL}>
              {uk.home.finder.fields.vin}
            </label>
            <input
              id={`${baseId}-vin`}
              className={FIELD}
              value={vin}
              onChange={(event) => {
                setVin(event.target.value)
                setError(null)
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${baseId}-error` : undefined}
              placeholder={uk.home.finder.placeholders.vin}
              maxLength={25}
            />
          </div>
        )}

        {tab === 'code' && (
          <div>
            <label htmlFor={`${baseId}-code`} className={LABEL}>
              {uk.home.finder.fields.code}
            </label>
            <input
              id={`${baseId}-code`}
              className={FIELD}
              value={code}
              onChange={(event) => {
                setCode(event.target.value)
                setError(null)
              }}
              maxLength={40}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${baseId}-error` : undefined}
              placeholder={uk.home.finder.placeholders.code}
            />
          </div>
        )}

        {error && (
          <p id={`${baseId}-error`} role="alert" className="mt-2 text-[13px] text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="mt-5 min-h-[52px] w-full rounded-btn bg-accent px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-[#ff6f3c]"
        >
          {uk.home.finder.submit}
        </button>

        <p className="mt-3 text-[13px] text-muted">{uk.home.finder.hint}</p>
      </form>
    </div>
  )
}
