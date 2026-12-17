import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { topicsOf, type TopicPage } from '../data/parkPages'
import { PARK_BY_ID, sourceLabel, type ParkId, type Source } from '../data/sheipaData'
import { fmtInt, RISE } from '../motion'
import { Facts } from './AlpinePages'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

/* 遊憩區主題分頁（使用者 2026/12/17：武陵、雪見、觀霧照高山區開子網站）：
   標題 → 大字數字 → 照片 → 有出處的事實，最下面上一頁／下一頁。資料在 data/parks/<園區>.ts。 */

const wrap = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-10'

function Cite({ source }: { source: Source }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={source.quote ? `原文：「${source.quote}」` : undefined}
      className="inline-flex items-center gap-0.5 text-[11px] text-ink-soft underline decoration-current/25 underline-offset-2 hover:decoration-current"
    >
      {sourceLabel(source)}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
      <span className="sr-only">（另開新視窗）</span>
    </a>
  )
}

/** 純數字加千分位；年份（單位「年」）不加 */
function bigNumber(v: string, unit: string) {
  return /^\d{5,}$/.test(v) || (/^\d{4}$/.test(v) && unit !== '年') ? fmtInt.format(Number(v)) : v
}

export function TopicView({ view, page, onPage }: { view: ParkId; page: string; onPage: (p: string) => void }) {
  const topics = topicsOf(view) ?? []
  const k = topics.findIndex((t) => t.id === page)
  const t = topics[k]
  if (!t) return null
  const park = PARK_BY_ID[view]
  const [lead, ...rest] = t.photos
  return (
    <>
      <section aria-labelledby="tp-title" className={`${wrap} pt-10 pb-2`}>
        <p className="kicker text-primary">
          {park.name} · <span className="figure">{String(k + 1).padStart(2, '0')}</span>
        </p>
        <h1 id="tp-title" className="mt-3 text-[2.25rem] leading-[1.2] sm:text-[2.75rem]">
          {t.name}
        </h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-[1.95] text-ink-soft">{t.blurb}</p>
      </section>

      {t.stats.length > 0 && (
        <section aria-label={`${t.name}的數字`} className={`${wrap} pt-8`}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {t.stats.map((s) => (
              <motion.li {...RISE} key={s.label} className="flex flex-col rounded-tile border border-hair bg-surface p-5">
                <p className="flex items-baseline gap-1.5">
                  <span className="figure text-[2.2rem] leading-none text-ink">{bigNumber(s.value, s.unit)}</span>
                  <span className="text-[13px] text-ink-soft">{s.unit}</span>
                </p>
                <p className="mt-2 text-[13px] leading-[1.7] text-ink">{s.label}</p>
                {s.year && <p className="mt-0.5 text-[11px] text-ink-soft">{s.year}</p>}
                <div className="mt-auto pt-3">
                  <Cite source={s.source} />
                </div>
              </motion.li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="tp-facts" className={`${wrap} pt-10`}>
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {lead && (
            <div className="flex flex-col gap-6 lg:sticky lg:top-32 lg:col-span-5">
              {[lead, ...rest].map((id) => (
                <figure key={id}>
                  <Photo id={id} className="aspect-[4/3] rounded-tile" />
                  <PhotoCredit id={id} className="mt-2" />
                </figure>
              ))}
            </div>
          )}
          <div className={lead ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <h2 id="tp-facts" className="text-[1.35rem]">
              {t.name}的故事
            </h2>
            <div className="mt-5">
              <Facts facts={t.facts} show={6} />
            </div>
          </div>
        </div>
      </section>

      <TopicPager view={view} topics={topics} k={k} onPage={onPage} />
    </>
  )
}

function TopicPager({ view, topics, k, onPage }: { view: ParkId; topics: readonly TopicPage[]; k: number; onPage: (p: string) => void }) {
  const prev = k === 0 ? { id: 'overview', name: '總覽' } : topics[k - 1]
  const next = topics[k + 1]
  const link = (p: { id: string; name: string }, dir: 'prev' | 'next') => (
    <a
      href={p.id === 'overview' ? `#/${view}` : `#/${view}/${p.id}`}
      onClick={(e) => {
        e.preventDefault()
        onPage(p.id)
      }}
      className={`group flex flex-col ${dir === 'next' ? 'items-end text-right' : ''}`}
    >
      <span className="text-[11px] text-ink-soft">{dir === 'prev' ? '上一頁' : '下一頁'}</span>
      <span className="mt-1 inline-flex items-center gap-1.5 font-serif text-[1.1rem] font-semibold tracking-heading text-ink transition-colors duration-500 group-hover:text-primary">
        {dir === 'prev' && <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />}
        {p.name}
        {dir === 'next' && <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4" />}
      </span>
    </a>
  )
  return (
    <nav aria-label="上一頁、下一頁" className={`${wrap} mt-16 flex justify-between gap-6 border-t border-hair py-8`}>
      {link(prev, 'prev')}
      {next ? link(next, 'next') : <span />}
    </nav>
  )
}

/** 總覽頁上的主題入口 */
export function TopicCards({ view, onPage }: { view: ParkId; onPage: (p: string) => void }) {
  const topics = topicsOf(view)
  if (!topics?.length) return null
  const park = PARK_BY_ID[view]
  return (
    <section aria-labelledby="tp-cards-title" className={`${wrap} pt-12`}>
      <SectionTitle kicker={`Explore · ${park.name}`} title="深入了解" id="tp-cards-title">
        {park.name}分成 {topics.length} 個主題，點選進入。
      </SectionTitle>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t, k) => (
          <motion.li {...RISE} key={t.id}>
            <a
              href={`#/${view}/${t.id}`}
              onClick={(e) => {
                e.preventDefault()
                onPage(t.id)
              }}
              className="group flex h-full flex-col overflow-hidden rounded-tile border border-hair bg-surface transition-colors duration-700 ease-sp hover:border-accent"
            >
              {t.photos[0] && <Photo id={t.photos[0]} zoomOnHover className="aspect-[16/9]" />}
              <span className="flex flex-1 flex-col p-5">
                <span className="figure text-[12px] text-accent">{String(k + 1).padStart(2, '0')}</span>
                <span className="mt-2 font-serif text-[1.2rem] font-semibold tracking-heading text-ink">{t.name}</span>
                <span className="mt-2 text-[13px] leading-[1.85] text-ink-soft">{t.blurb}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] text-primary">
                  進入
                  <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
                </span>
              </span>
            </a>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
