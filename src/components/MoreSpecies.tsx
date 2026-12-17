import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { sourceLabel } from '../data/sheipaData'
import { MORE_SPECIES } from '../data/moreSpecies'
import type { Species } from '../data/sheipaData'
import { AREAS, type SpeciesArea } from '../data/speciesIndex'
import { RISE } from '../motion'

/** 有官方原文證明在這一區、但還沒有可用授權照片的物種：文字＋出處 */
/** kinds：只列這幾個類群（高海拔區分植物、動物兩頁用） */
export function MoreSpecies({ area, kinds }: { area: SpeciesArea['id']; kinds?: readonly Species['kind'][] }) {
  const items = MORE_SPECIES[area]?.filter((m) => !kinds || kinds.includes(m.kind))
  if (!items?.length) return null
  const title = `${area}-more-title`
  const name = AREAS.find((a) => a.id === area)?.name ?? ''
  return (
    <section aria-labelledby={title} className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10 lg:pb-24">
      <h3 id={title} className="text-[1.15rem]">
        {name}也記錄過
        <span className="ml-2 align-middle text-[12px] font-normal tracking-normal text-ink-soft">尚無可用授權的照片，先列文字與出處</span>
      </h3>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {items.map((m) => (
          <motion.li {...RISE} key={m.name} className="rounded-tile border border-hair bg-surface p-5">
            <p className="kicker text-primary">{m.kind}</p>
            <p className="mt-1 font-serif text-[1.15rem] font-semibold tracking-heading">{m.name}</p>
            <p className="font-figure text-[12px] text-ink-soft italic">{m.scientificName}</p>
            <p className="mt-2 text-[13px] leading-[1.85] text-ink-soft">{m.text}</p>
            <ul className="mt-2 flex flex-col gap-1">
              {m.sources.map((src) => (
                <li key={src.url + src.quote}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`原文：「${src.quote}」`}
                    className="inline-flex items-center gap-0.5 text-[11px] text-ink-soft underline decoration-current/25 underline-offset-2 hover:decoration-current"
                  >
                    {sourceLabel(src)}
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
                    <span className="sr-only">（另開新視窗）</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
