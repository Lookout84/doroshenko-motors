import Link from 'next/link'
import { ProductCard } from '@/components/catalog/product-card'
import { Container } from '@/components/ui/container'
import type { Product } from '@/lib/data/types'

interface ArrivalsSectionProps {
  title: string
  allLinkLabel: string
  allLinkHref: string
  products: Product[]
}

/** «Нові надходження»: 4 картки + посилання «Усі двигуни» праворуч. */
export function ArrivalsSection({
  title,
  allLinkLabel,
  allLinkHref,
  products,
}: ArrivalsSectionProps) {
  return (
    <section className="pb-11 md:pb-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-[32px] leading-none md:text-h2">{title}</h2>
          <Link
            href={allLinkHref}
            className="text-[15px] font-medium text-ink underline underline-offset-4 hover:no-underline"
          >
            {allLinkLabel}
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 md:mt-8">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} className="h-full" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
