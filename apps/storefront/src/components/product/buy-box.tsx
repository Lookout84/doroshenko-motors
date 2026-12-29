import { PurchaseActions } from '@/components/cart/purchase-actions'
import { NotifyForm } from '@/components/product/notify-form'
import { ButtonLink } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/status-badge'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import {
  donorLabel,
  fuelLabel,
  gearboxLabel,
  mileageLabel,
  productHref,
  productKind,
  productName,
  volumeLabel,
} from '@/lib/data'
import type { Product } from '@/lib/data/types'
import { buildQuery, DEFAULT_FILTERS } from '@/lib/filters'
import { interpolate } from '@/lib/format'
import { formatHryvnia } from '@/lib/format'

interface BuyBoxProps {
  product: Product
}

function DeliveryBlock() {
  return (
    <div className="mt-5 rounded-card bg-paper p-4">
      <p className="text-[15px] font-semibold text-ink">{uk.product.deliveryTitle}</p>
      <div className="mt-3 flex items-end gap-3">
        <div className="flex-1">
          <label htmlFor="delivery-city" className="block text-[13px] text-muted">
            {uk.product.deliveryCity}
          </label>
          <select
            id="delivery-city"
            className="mt-1 h-11 w-full rounded-btn border border-field-border bg-card px-3 text-[14px] text-ink"
            defaultValue=""
          >
            <option value="">{uk.product.deliveryCityPlaceholder}</option>
            <option value="kyiv">Київ</option>
            <option value="lviv">Львів</option>
            <option value="odesa">Одеса</option>
            <option value="dnipro">Дніпро</option>
            <option value="kharkiv">Харків</option>
          </select>
        </div>
        <p className="font-display pb-2 text-[20px] font-bold whitespace-nowrap text-ink">
          {uk.product.deliveryCostLabel}
        </p>
      </div>
      <p className="mt-2 text-[13px] leading-snug text-muted">{uk.product.deliveryNote}</p>
    </div>
  )
}

function WarrantyPlate() {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-card bg-paper p-4">
      <svg
        width="20"
        height="22"
        viewBox="0 0 20 22"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      >
        <path
          d="M10 1l8 3v7c0 5-3.6 8.4-8 10-4.4-1.6-8-5-8-10V4l8-3z"
          fill="none"
          stroke="#1e7b45"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 11l2.5 2.5L14 8"
          fill="none"
          stroke="#1e7b45"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="text-[13px] leading-snug text-muted">
        {interpolate(uk.product.warrantyNote, { days: site.warrantyDays })}
      </p>
    </div>
  )
}

/** Блок покупки: статус, назва, ціна, кнопки, доставка, гарантія. */
export function BuyBox({ product }: BuyBoxProps) {
  const sold = product.status === 'sold'
  const title = productName(product)
  const shortTitle = `${productKind(product)} ${product.makeName}`
  const donor = donorLabel(product)

  const specs = [
    gearboxLabel(product),
    volumeLabel(product),
    fuelLabel(product),
    mileageLabel(product)?.toLowerCase(),
    donor && `${uk.product.donorCar.toLowerCase()} ${donor}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="rounded-panel border border-line bg-card p-5 md:p-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <StatusBadge status={product.status} />
        <p className="text-[13px] text-muted">
          {interpolate(uk.labels.inventoryNumber, { value: product.inventoryNumber })}
        </p>
      </div>

      <h1 className="mt-3 text-[36px] leading-[0.98] md:text-product-h1">
        <span className="md:hidden">
          {shortTitle}
          <br />
          {product.engineCode}
        </span>
        <span className="hidden md:inline">{title}</span>
      </h1>

      <p className="mt-3 text-[14px] leading-snug text-muted md:text-[15px]">{specs}</p>

      <p
        className={cn(
          'font-display mt-5 text-[34px] font-bold leading-none md:text-price-lg',
          sold ? 'text-muted-sold line-through' : 'text-ink'
        )}
      >
        {formatHryvnia(product.priceUah)}
      </p>

      {sold ? (
        <>
          <div className="mt-5 rounded-card bg-paper p-4">
            <p className="text-[15px] leading-relaxed text-ink">
              {interpolate(uk.sold.notice, {
                date: product.soldAt
                  ? interpolate(uk.sold.noticeDate, { date: formatDate(product.soldAt) })
                  : '',
              })}
            </p>
          </div>

          <NotifyForm />

          <ButtonLink
            href={`/dviguny${buildQuery({ ...DEFAULT_FILTERS, type: product.type, make: product.makeSlug })}`}
            variant="outline"
            size="lg"
            className="mt-3 w-full"
          >
            {uk.sold.similarLink}
          </ButtonLink>

          <p className="mt-4 text-[13px] text-muted">
            {uk.common.callUs}{' '}
            <a href={site.phoneHref} className="font-semibold text-ink hover:underline">
              {site.phoneLabel}
            </a>
          </p>
        </>
      ) : (
        <>
          <PurchaseActions
            product={{
              handle: product.handle,
              title,
              href: productHref(product),
              priceUah: product.priceUah,
            }}
            reserved={product.status === 'reserved'}
            withInstall={product.type === 'engine'}
          />

          <p className="mt-4 text-[13px] leading-snug text-muted">
            {interpolate(uk.product.reservationNote, { minutes: site.reservationMinutes })}
          </p>

          <DeliveryBlock />
        </>
      )}

      <WarrantyPlate />
    </div>
  )
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
