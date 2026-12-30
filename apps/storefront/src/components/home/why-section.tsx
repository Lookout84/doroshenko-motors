import { Container } from '@/components/ui/container'

interface WhyItem {
  title: string
  text: string
}

/** «Чому купують у нас»: темна секція, 4 колонки з верхньою лінією accent. */
export function WhySection({ title, items }: { title: string; items: WhyItem[] }) {
  return (
    <section className="bg-ink-2 py-11 md:py-20">
      <Container>
        <h2 className="text-[32px] leading-none text-white md:text-h2">{title}</h2>

        <ul className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-4 md:gap-8">
          {items.map((item) => (
            <li key={item.title} className="border-t-2 border-accent pt-5">
              <p className="text-[18px] font-semibold text-white">{item.title}</p>
              <p className="mt-2 text-[15px] leading-snug text-muted-dark">{item.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
