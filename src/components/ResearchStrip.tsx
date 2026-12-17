import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { sourceLabel } from '../data/sheipaData'
import type { ViewId } from '../data/views'
import { RESEARCH, researchJump, WHERE_NAME } from '../data/wenshuiData'
import { RISE } from '../motion'
import { SectionTitle } from './SectionTitle'

/** 首頁：保育研究連線（髮絲線卡片；每個數字都附出處） */
export function ResearchStrip({ onGo, onSpecies }: { onGo: (id: ViewId) => void; onSpecies: (id: string) => void }) {
  const items = RESEARCH.filter((r) => r.where !== 'wenshui')
  return (
    <section aria-labelledby="research-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <SectionTitle kicker="Research · 03" title="保育研究" id="research-title">
        管理處在國家公園裡做的調查與監測。每個數字都連到雪霸處原文；汶水生態池的研究在汶水頁。
      </SectionTitle>
      <ol className="mt-8 grid border-t border-hair md:grid-cols-3">
        {items.map((r, i) => {
          const jump = researchJump(r)
          return (
          <motion.li {...RISE} key={r.id} className={`flex flex-col py-6 md:px-6 ${i > 0 ? 'border-t border-hair md:border-t-0 md:border-l' : 'md:pl-0'}`}>
            <p className="kicker text-primary">
              {String(i + 1).padStart(2, '0')} · {WHERE_NAME[r.where]} · {r.period}
            </p>
            <h3 className="mt-3 text-[1.2rem] leading-[1.5]">{r.title}</h3>
            <p className="mt-1 text-[12px] text-ink-soft">{r.by}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              {r.metrics.map((m) => (
                <div key={m.label}>
                  <dt className="text-[11px] text-ink-soft">{m.label}</dt>
                  <dd className="figure mt-1 text-[15px] font-medium text-ink">
                    <a href={m.fact.source.url} target="_blank" rel="noopener noreferrer" title={`原文：「${m.fact.source.quote}」`} className="hover:text-primary">
                      {m.value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[13px] leading-[1.9] text-ink-soft">{r.summary.text}</p>
            <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[12px]">
              <a href={r.summary.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-ink-soft hover:text-primary">
                {sourceLabel(r.summary.source)}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
                <span className="sr-only">（另開新視窗）</span>
              </a>
              {jump && (
                <button type="button" onClick={() => ('species' in jump ? onSpecies(jump.species) : onGo(jump.view))} className="text-primary hover:underline">
                  {jump.label}
                </button>
              )}
            </div>
          </motion.li>
          )
        })}
      </ol>
    </section>
  )
}
