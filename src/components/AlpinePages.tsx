import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { AlpineFact } from '../data/alpineData'
import { useId, useState } from 'react'
import { BLOOM, PEAKS, RESEARCH_TOPICS, SAFETY, SURVEYS, ZONES, type Peak } from '../data/alpineMore'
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

/* ---------- 山岳剖面圖（使用者 2026/12/17：做成跟首頁一樣的層巒圖，換一組漸層） ----------
   山峰高度照標高（2,600 公尺為底），最高的放中間、往兩側遞減排成山脈；不是實際方位。
   漸層：山頂雪白 → 冰藍灰 → 融進底色（首頁是各區主題色）。 */

const SK_W = 1200
const SK_H = 360
const SK_BASE = 2600
const SK_TOP = 3886
const SK_GROUND = 330
const SK_SKY = 92

function skylineOrder<T>(items: readonly T[]): T[] {
  // 高到低排好的，交錯放到中間的左右
  const out: T[] = []
  items.forEach((it, i) => (i % 2 === 0 ? out.push(it) : out.unshift(it)))
  return out
}

function peakPath(x: number, y: number, half: number) {
  const g = SK_GROUND + 30
  // 兩側稍微內凹的山坡＋圓一點的山頂
  const h = g - y
  // 左坡帶一段肩稜、右坡較陡：不要每座都是對稱的錐
  return `M${x - half} ${g} C${x - half * 0.7} ${g - h * 0.3} ${x - half * 0.5} ${y + h * 0.42} ${x - half * 0.3} ${y + h * 0.3} S${x - 14} ${y + 4} ${x - 4} ${y + 1} Q${x} ${y - 2} ${x + 5} ${y + 2} C${x + half * 0.2} ${y + h * 0.18} ${x + half * 0.5} ${g - h * 0.4} ${x + half} ${g} Z`
}

function PeaksSkyline({ peaks, onPick }: { peaks: readonly Peak[]; onPick: (name: string) => void }) {
  const gid = useId().replace(/:/g, '')
  const [on, setOn] = useState<string | null>(null)
  const order = skylineOrder(peaks)
  const step = (SK_W - 80) / (order.length - 1)
  const pts = order.map((p, i) => {
    const x = 40 + i * step
    const y = SK_GROUND - ((p.elevation - SK_BASE) / (SK_TOP - SK_BASE)) * (SK_GROUND - SK_SKY)
    return { p, x, y }
  })
  // 先畫高的（在後面），矮的疊在前面
  const back = [...pts].sort((a, b) => a.y - b.y)
  const rank = new Map(peaks.map((p, i) => [p.name, i]))
  return (
    <figure className="mt-8">
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <svg viewBox={`0 0 ${SK_W} ${SK_H}`} className="block h-auto w-full min-w-[760px]" role="img" aria-label={`雪霸主要山峰標高：${peaks.map((p) => `${p.name} ${p.elevation} 公尺`).join('、')}`}>
          <defs>
            <linearGradient id={`${gid}-far`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#EEF2F4" stopOpacity="0.95" />
              <stop offset="0.25" stopColor="#9CB4C2" stopOpacity="0.75" />
              <stop offset="1" stopColor="var(--bg-base)" stopOpacity="1" />
            </linearGradient>
            <linearGradient id={`${gid}-near`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#DCE5EA" stopOpacity="0.95" />
              <stop offset="0.3" stopColor="#5E7783" stopOpacity="0.8" />
              <stop offset="1" stopColor="var(--bg-base)" stopOpacity="1" />
            </linearGradient>
            <linearGradient id={`${gid}-on`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F4EFEA" stopOpacity="1" />
              <stop offset="0.3" stopColor="var(--color-accent)" stopOpacity="0.7" />
              <stop offset="1" stopColor="var(--bg-base)" stopOpacity="1" />
            </linearGradient>
          </defs>
          {back.map(({ p, x, y }) => {
            const near = (rank.get(p.name) ?? 0) >= peaks.length / 2
            const fill = on === p.name ? `${gid}-on` : near ? `${gid}-near` : `${gid}-far`
            return (
              <g
                key={p.name}
                className="cursor-pointer"
                onPointerEnter={() => setOn(p.name)}
                onPointerLeave={() => setOn(null)}
                onClick={() => onPick(p.name)}
              >
                <path d={peakPath(x, y, step * 1.7)} fill={`url(#${fill})`} />
                <path d={peakPath(x, y, step * 1.7)} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1" />
              </g>
            )
          })}
          {/* 3,000 公尺參考線 */}
          {[3000, 3500].map((m) => {
            const y = SK_GROUND - ((m - SK_BASE) / (SK_TOP - SK_BASE)) * (SK_GROUND - SK_SKY)
            return (
              <g key={m} aria-hidden="true">
                <line x1="0" x2={SK_W} y1={y} y2={y} stroke="var(--color-ink)" strokeOpacity="0.12" strokeDasharray="3 6" />
                <text x="4" y={y - 5} className="figure fill-ink-soft" fontSize="11">
                  {fmtInt.format(m)} m
                </text>
              </g>
            )
          })}
          {/* 雲海 */}
          <rect x="0" y={SK_GROUND - 6} width={SK_W} height={SK_H - SK_GROUND + 6} fill="var(--bg-base)" opacity="0.7" />
          {/* 山名＋標高：上下兩排交錯，不互相壓到 */}
          {pts.map(({ p, x, y }, i) => {
            const ty = y - 14 - (i % 2) * 30
            const hl = on === null || on === p.name
            return (
              <g key={p.name} aria-hidden="true" opacity={hl ? 1 : 0.45} style={{ transition: 'opacity 0.5s var(--ease-sp)' }}>
                <line x1={x} x2={x} y1={ty + 4} y2={y - 2} stroke="var(--color-ink)" strokeOpacity="0.35" />
                <circle cx={x} cy={y} r={on === p.name ? 4 : 2.5} fill={on === p.name ? 'var(--color-accent)' : 'var(--color-ink)'} />
                <text x={x} y={ty - 12} textAnchor="middle" className="fill-ink font-serif" fontSize="13" fontWeight="600">
                  {p.name.replace(/（.*）/, '')}
                </text>
                <text x={x} y={ty} textAnchor="middle" className="figure fill-ink-soft" fontSize="11">
                  {fmtInt.format(p.elevation)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="mt-2 text-[11px] text-ink-soft">山峰高低照標高畫（2,600 公尺為底），最高的雪山主峰放中間、兩側遞減，排列不是實際方位。點山峰看下面的介紹。</figcaption>
    </figure>
  )
}

/* ---------- 山岳：標高剖面＋每座山的卡片 ---------- */

export function PeaksPage() {
  const sorted = [...PEAKS].sort((a, b) => b.elevation - a.elevation)
  const pick = (name: string) => document.getElementById(`peak-${name}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  return (
    <>
      <section aria-labelledby="peaks-bars-title" className={wrap}>
        <SectionTitle kicker="Skyline" title="群峰剖面" id="peaks-bars-title">
          標高照雪霸處各登山路線頁、地質景觀頁的原文。
        </SectionTitle>
        <PeaksSkyline peaks={sorted} onPick={pick} />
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
            <motion.li {...RISE} key={p.name} id={`peak-${p.name}`} className="flex scroll-mt-32 flex-col rounded-tile border border-hair bg-surface p-5">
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
