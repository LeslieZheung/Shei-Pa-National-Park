import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { AlpineFact } from '../data/alpineData'
import { BLOOM, PEAKS, RESEARCH_TOPICS, SAFETY, SURVEYS, ZONES } from '../data/alpineMore'
import { sourceLabel, type Source } from '../data/sheipaData'
import { fmtInt, RISE } from '../motion'
import { Expand } from './Expand'
import { SectionTitle } from './SectionTitle'

/* 高海拔區的新分頁（使用者 2026/12/17：照官網內容加深加廣）：山岳、登山安全、植群帶與花期、動物調查、保育研究。
   資料在 alpineMore.ts，每一句都有官方出處與原文。 */

function Cite({ source, className = 'text-ink-soft' }: { source: Source; className?: string }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={source.quote ? `原文：「${source.quote}」` : undefined}
      className={`inline-flex items-center gap-0.5 text-[11px] underline decoration-current/25 underline-offset-2 hover:decoration-current ${className}`}
    >
      {sourceLabel(source)}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
      <span className="sr-only">（另開新視窗）</span>
    </a>
  )
}

/** show：手機先顯示幾則（其餘按「展開」）；桌機全部顯示 */
export function Facts({ facts, onDark = false, show = 2 }: { facts: readonly AlpineFact[]; onDark?: boolean; show?: number }) {
  return (
    <Expand
      items={facts}
      show={show}
      onDark={onDark}
      className="flex flex-col gap-3"
      render={(f) => (
        <li key={f.text} className={`text-[13px] leading-[1.85] ${onDark ? 'text-white/85' : 'text-ink-soft'}`}>
          {f.text}
          <div className="mt-0.5">
            <Cite source={f.source} className={onDark ? 'text-white/60' : 'text-ink-soft'} />
          </div>
        </li>
      )}
    />
  )
}

const wrap = 'mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-10'

/* ---------- 山岳：標高剖面＋每座山的卡片 ---------- */

export function PeaksPage() {
  const sorted = [...PEAKS].sort((a, b) => b.elevation - a.elevation)
  const top = sorted[0]?.elevation ?? 3886
  const low = 3000
  return (
    <>
      <section aria-labelledby="peaks-bars-title" className={wrap}>
        <SectionTitle kicker="Elevation" title="由高到低" id="peaks-bars-title">
          標高照雪霸處各登山路線頁、地質景觀頁的原文。長條從 3,000 公尺起算。
        </SectionTitle>
        <ol className="mt-8 flex flex-col gap-2">
          {sorted.map((p) => (
            <motion.li {...RISE} key={p.name} className="grid grid-cols-[7.5rem_1fr_4.5rem] items-center gap-3 text-[13px] sm:grid-cols-[9rem_1fr_5rem]">
              <span className="font-serif font-semibold tracking-heading text-ink">{p.name}</span>
              <span className="relative h-2 overflow-hidden rounded-full bg-hair/60">
                <span className="absolute inset-y-0 left-0 rounded-full bg-primary/70" style={{ width: `${Math.max(4, ((p.elevation - low) / (top - low)) * 100)}%` }} />
              </span>
              <span className="figure text-right text-ink-soft">{fmtInt.format(p.elevation)} m</span>
            </motion.li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="peaks-cards-title" className={wrap}>
        <h2 id="peaks-cards-title" className="mt-6 text-[1.35rem]">
          各山介紹
        </h2>
        <Expand
          items={sorted}
          show={5}
          unit="座山"
          className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3"
          render={(p) => (
            <motion.li {...RISE} key={p.name} className="flex flex-col rounded-tile border border-hair bg-surface p-5">
              <p className="kicker text-primary">{p.route}</p>
              <p className="mt-2 flex items-baseline justify-between gap-3">
                <span className="font-serif text-[1.2rem] font-semibold tracking-heading">{p.name}</span>
                <span className="figure text-[1.1rem] text-ink">{fmtInt.format(p.elevation)} m</span>
              </p>
              <div className="mt-3">
                <Facts facts={p.facts} show={1} />
              </div>
            </motion.li>
          )}
        />
      </section>
    </>
  )
}

/* ---------- 登山安全與入園 ---------- */

export function SafetySection() {
  return (
    <section aria-labelledby="safety-title" className={`${wrap} pt-16`}>
      <SectionTitle kicker="Before you go" title="入園與登山安全" id="safety-title">
        出發前請以雪霸處與國家公園署公告為準；這裡整理官方提醒的重點。
      </SectionTitle>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {SAFETY.map((g) => (
          <motion.div {...RISE} key={g.topic} className="rounded-tile border border-hair bg-surface p-5">
            <p className="font-serif text-[1.1rem] font-semibold tracking-heading">{g.topic}</p>
            <div className="mt-3">
              <Facts facts={g.facts} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------- 植群帶（由上而下的剖面條）＋花期 ---------- */

const MONTHS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

export function ZoneSection() {
  return (
    <>
      <section aria-labelledby="zones-title" className={wrap}>
        <SectionTitle kicker="Vegetation zones" title="依海拔分帶" id="zones-title">
          從雪東線登山口往上走，植物隨海拔、風與積雪換成不同的群落。海拔範圍照各出處原文，彼此略有出入。
        </SectionTitle>
        <ol className="mt-8 flex flex-col">
          {ZONES.map((z, k) => (
            <motion.li {...RISE} key={z.name} className="grid gap-4 border-t border-hair py-6 md:grid-cols-[12rem_1fr]">
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-1.5 h-10 w-1 rounded-full" style={{ backgroundColor: `color-mix(in srgb, var(--color-primary) ${90 - k * 14}%, #5b6e60)` }} />
                <div>
                  <p className="font-serif text-[1.15rem] font-semibold tracking-heading">{z.name}</p>
                  <p className="figure mt-1 text-[12px] text-ink-soft">{z.range}</p>
                </div>
              </div>
              <div>
                {z.plants.length > 0 && <p className="text-[13px] text-ink">{z.plants.join('、')}</p>}
                <div className="mt-2">
                  <Facts facts={z.facts} show={1} />
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>
      {BLOOM.length > 0 && (
        <section aria-labelledby="bloom-title" className={wrap}>
          <h2 id="bloom-title" className="mt-6 text-[1.35rem]">
            花期
          </h2>
          <p className="mt-2 text-[12px] text-ink-soft">原文只寫「夏季」「盛夏」的，表上以 6～8 月、7～8 月示意；月份以原文為準。</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-[12px]">
              <thead>
                <tr className="text-ink-soft">
                  <th scope="col" className="w-36 pb-2 text-left font-normal">
                    植物
                  </th>
                  {MONTHS.map((m) => (
                    <th key={m} scope="col" className="pb-2 font-normal">
                      {m}月
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BLOOM.map((b) => (
                  <tr key={b.name} className="border-t border-hair">
                    <th scope="row" className="py-2 pr-2 text-left font-serif font-semibold tracking-heading">
                      {b.name}
                      <div className="font-sans text-[11px] font-normal tracking-normal text-ink-soft">{b.label}</div>
                      <div className="font-sans font-normal">
                        <Cite source={b.source} />
                      </div>
                    </th>
                    {MONTHS.map((m, i) => (
                      <td key={m} className="px-0.5 py-2">
                        <span className={`block h-2 rounded-full ${b.months.includes(i + 1) ? 'bg-accent/80' : 'bg-transparent'}`} />
                        <span className="sr-only">{b.months.includes(i + 1) ? `${m}月開花` : ''}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

/* ---------- 動物調查成果 ---------- */

export function SurveySection() {
  if (!SURVEYS.length) return null
  return (
    <section aria-labelledby="survey-title" className={wrap}>
      <SectionTitle kicker="Surveys" title="調查看到了什麼" id="survey-title">
        雪霸處委託的自動相機、鳥類調查在雪山沿線的發現。
      </SectionTitle>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {SURVEYS.map((g) => (
          <motion.div {...RISE} key={g.group} className="rounded-tile border border-hair bg-surface p-5">
            <p className="font-serif text-[1.1rem] font-semibold tracking-heading">{g.group}</p>
            <div className="mt-3">
              <Facts facts={g.facts} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------- 保育與研究 ---------- */

export function ResearchSection() {
  return (
    <section aria-labelledby="research-al-title" className={wrap}>
      <SectionTitle kicker="Research" title="高山正在改變" id="research-al-title">
        雪霸處在雪山的長期觀測與研究。
      </SectionTitle>
      <div className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {RESEARCH_TOPICS.map((g) => (
          <motion.div {...RISE} key={g.topic} className="rounded-tile border border-hair bg-surface p-5">
            <p className="font-serif text-[1.1rem] font-semibold tracking-heading">{g.topic}</p>
            <div className="mt-3">
              <Facts facts={g.facts} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
