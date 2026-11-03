import type { Dictionary } from '@/i18n/dictionaries'

export function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-zinc-500">
        <p>{dict.footer.note}</p>
        <p>{dict.footer.rights}</p>
      </div>
    </footer>
  )
}
