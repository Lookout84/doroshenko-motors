import Link from 'next/link'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { paginationItems } from '@/lib/data'
import { buildQuery, type CatalogFilters } from '@/lib/filters'

interface PaginationProps {
  filters: CatalogFilters
  page: number
  pageCount: number
  /** Базовий шлях збереження фільтрів (напр. /dviguny або /dviguny/bmw). */
  basePath: string
}

/** Пагінація: кнопки 44×44, активна — bg ink. */
export function Pagination({ filters, page, pageCount, basePath }: PaginationProps) {
  if (pageCount <= 1) {
    return null
  }

  const items = paginationItems(page, pageCount)

  function href(target: number): string {
    return `${basePath}${buildQuery({ ...filters, page: target })}`
  }

  return (
    <nav aria-label={uk.catalog.pagination} className="mt-10 flex justify-center">
      <ul className="flex items-center gap-2">
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={href(item)}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-btn border text-[15px] font-medium',
                  item === page
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-card text-ink hover:border-ink'
                )}
              >
                {item}
              </Link>
            </li>
          )
        )}
      </ul>
    </nav>
  )
}
