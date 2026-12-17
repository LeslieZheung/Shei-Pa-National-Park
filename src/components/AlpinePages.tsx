import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import type { AlpineFact } from '../data/alpineData'
import { useId, useState } from 'react'
import { BLOOM, PEAKS, RESEARCH_TOPICS, SAFETY, SURVEYS, ZONES, type Peak } from '../data/alpineMore'
import { sourceLabel, type Source } from '../data/sheipaData'
import { EASE, fmtInt, RISE } from '../motion'
import { Expand } from './Expand'
import { Photo, PhotoCredit } from './Photo'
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

/* ---------- 山岳：和雪山比高（使用者 2026/12/17：左邊各山高度，右邊側視圖，以雪山為基準，
   點一座山＝只畫那座山和雪山兩座，跟首頁一樣的層巒漸層，一目了然） ----------
   山形是示意（不是實際稜線），高度照標高：2,600 公尺為底。 */

const CP_W = 800
const CP_H = 440
const CP_BASE = 2600
const CP_TOP = 3886
const CP_GROUND = 400
const CP_SKY = 96

const cpY = (m: number) => CP_GROUND - ((m - CP_BASE) / (CP_TOP - CP_BASE)) * (CP_GROUND - CP_SKY)

/** 側視山形：指令結構固定（M C C C C L L Z），換山時可以平滑形變 */
function ridgeD(cx: number, top: number, half: number) {
  const g = CP_GROUND + 40
  const h = g - top
  return [
    `M${cx - half} ${g}`,
    `C${cx - half * 0.72} ${g - h * 0.28} ${cx - half * 0.52} ${top + h * 0.46} ${cx - half * 0.32} ${top + h * 0.3}`,
    `C${cx - half * 0.18} ${top + h * 0.2} ${cx - half * 0.08} ${top + 6} ${cx} ${top}`,
    `C${cx + half * 0.1} ${top + 8} ${cx + half * 0.22} ${top + h * 0.22} ${cx + half * 0.4} ${top + h * 0.38}`,
    `C${cx + half * 0.6} ${top + h * 0.55} ${cx + half * 0.8} ${g - h * 0.25} ${cx + half} ${g}`,
    `L${cx + half} ${CP_H}`,
    `L${cx - half} ${CP_H}`,
    'Z',
  ].join(' ')
}

function PeakCompare({ peaks }: { peaks: readonly Peak[] }) {
  const gid = useId().replace(/:/g, '')
  const reduce = useReducedMotion()
  const snow = peaks[0]
  const [sel, setSel] = useState(peaks[1]?.name ?? snow.name)
  const p = peaks.find((x) => x.name === sel) ?? snow
  const same = p.name === snow.name
  const ySnow = cpY(snow.elevation)
  const yP = cpY(p.elevation)
  const diff = snow.elevation - p.elevation
  const t = { duration: reduce ? 0 : 0.9, ease: EASE }
  const snowX = same ? 400 : 330
  const label = same
    ? `${snow.name} ${snow.elevation} 公尺，雪霸國家公園最高峰`
    : `${p.name} ${p.elevation} 公尺，比${snow.name}（${snow.elevation} 公尺）低 ${diff} 公尺`
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-10">
      <ol className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1" aria-label="選一座山，和雪山比高">
        {peaks.map((x) => {
          const on = x.name === sel
          return (
            <li key={x.name}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSel(x.name)}
                className={`flex w-full items-baseline justify-between gap-3 border-b border-hair py-2 text-left text-[13px] transition-colors duration-300 ${on ? 'text-primary' : 'text-ink hover:text-primary'}`}
              >
                <span className="flex items-center gap-2 font-serif font-semibold tracking-heading">
                  <span aria-hidden="true" className={`inline-block size-1.5 rounded-full transition-colors duration-300 ${on ? 'bg-accent' : 'bg-transparent'}`} />
                  {x.name}
                </span>
                <span className="figure text-ink-soft">{fmtInt.format(x.elevation)} m</span>
              </button>
            </li>
          )
        })}
      </ol>
      <figure className="lg:sticky lg:top-32 lg:col-span-8 lg:self-start">
        <div
          style={{
            maskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)',
          }}
        >
          <svg viewBox={`0 0 ${CP_W} ${CP_H}`} className="block h-auto w-full" role="img" aria-label={label}>
            <defs>
              <linearGradient id={`${gid}-snow`} gradientUnits="userSpaceOnUse" x1="0" y1={CP_SKY} x2="0" y2={CP_H}>
                <stop offset="0" stopColor="#9CB4C2" stopOpacity="0.55" />
                <stop offset="0.5" stopColor="#9CB4C2" stopOpacity="0.22" />
                <stop offset="1" stopColor="var(--bg-base)" stopOpacity="1" />
              </linearGradient>
              <linearGradient id={`${gid}-pick`} gradientUnits="userSpaceOnUse" x1="0" y1={CP_SKY} x2="0" y2={CP_H}>
                <stop offset="0" style={{ stopColor: 'var(--color-primary)' }} stopOpacity="0.85" />
                <stop offset="0.55" style={{ stopColor: 'var(--color-primary)' }} stopOpacity="0.3" />
                <stop offset="1" stopColor="var(--bg-base)" stopOpacity="1" />
              </linearGradient>
              <filter id={`${gid}-fog`} x="-20%" y="-80%" width="140%" height="260%">
                <feGaussianBlur stdDeviation="18" />
              </filter>
            </defs>

            {/* 雪山：基準，淡色在後 */}
            <motion.path initial={false} animate={{ d: ridgeD(snowX, ySnow, 300) }} transition={t} fill={`url(#${gid}-snow)`} />
            <motion.path initial={false} animate={{ d: ridgeD(snowX, ySnow, 300) }} transition={t} fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1" vectorEffect="non-scaling-stroke" />

            {/* 選的山：主題色在前（選雪山本身時退到雪山後面、看不到） */}
            <motion.g initial={false} animate={{ opacity: same ? 0 : 1 }} transition={t}>
              <motion.path initial={false} animate={{ d: ridgeD(540, same ? ySnow : yP, 250) }} transition={t} fill={`url(#${gid}-pick)`} />
              <motion.path initial={false} animate={{ d: ridgeD(540, same ? ySnow : yP, 250) }} transition={t} fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </motion.g>

            <ellipse cx="400" cy={CP_GROUND - 10} rx="420" ry="26" fill="var(--bg-base)" opacity="0.65" filter={`url(#${gid}-fog)`} />

            {/* 高度線：雪山 */}
            <motion.g initial={false} animate={{ x: snowX - 330 }} transition={t}>
              <line x1="20" x2="330" y1={ySnow} y2={ySnow} stroke="var(--color-ink)" strokeOpacity="0.35" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
              <circle cx="330" cy={ySnow} r="3.5" fill="var(--color-ink)" />
            </motion.g>
            <text x="20" y={ySnow - 10} className="fill-ink font-serif" fontSize="15" fontWeight="600">
              {snow.name}
              <tspan className="figure fill-ink-soft" fontSize="13" fontWeight="400" dx="8">
                {fmtInt.format(snow.elevation)} m
              </tspan>
            </text>

            {/* 高度線：選的山＋差多少 */}
            <motion.g initial={false} animate={{ opacity: same ? 0 : 1 }} transition={t}>
              <motion.line initial={false} animate={{ y1: yP, y2: yP }} transition={t} x1="540" x2={CP_W - 20} stroke="var(--color-accent)" strokeOpacity="0.7" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
              <motion.circle initial={false} animate={{ cy: yP }} transition={t} cx="540" r="4" fill="var(--color-accent)" />
              <motion.line initial={false} animate={{ y2: yP }} transition={t} x1={CP_W - 60} x2={CP_W - 60} y1={ySnow} stroke="var(--color-ink)" strokeOpacity="0.4" vectorEffect="non-scaling-stroke" />
              <line x1={CP_W - 66} x2={CP_W - 54} y1={ySnow} y2={ySnow} stroke="var(--color-ink)" strokeOpacity="0.4" vectorEffect="non-scaling-stroke" />
              <motion.text initial={false} animate={{ y: yP + 22 }} transition={t} x={CP_W - 20} textAnchor="end" className="fill-ink font-serif" fontSize="15" fontWeight="600">
                {p.name}
                <tspan className="figure fill-ink-soft" fontSize="13" fontWeight="400" dx="8">
                  {fmtInt.format(p.elevation)} m
                </tspan>
              </motion.text>
              <motion.text initial={false} animate={{ y: (ySnow + yP) / 2 + 4 }} transition={t} x={CP_W - 70} textAnchor="end" className="figure fill-ink-soft" fontSize="12">
                {same ? '' : `低 ${fmtInt.format(diff)} m`}
              </motion.text>
            </motion.g>
          </svg>
        </div>
        <figcaption className="mt-2 text-[12px] leading-[1.8] text-ink-soft">
          {same ? `${snow.name}是雪霸國家公園的最高峰。` : `${p.name}比${snow.name}低 ${fmtInt.format(diff)} 公尺。`}
          山形是示意，高度照標高畫（2,600 公尺為底）。
        </figcaption>
      </figure>
    </div>
  )
}

/** 山的照片：預設收起，點「看照片」才展開（沒有照片的山不顯示按鈕） */
function PeakPhoto({ p }: { p: Peak }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!p.photo) return null
  return (
    <div className="border-b border-hair">
      <motion.div initial={false} animate={{ height: open ? 'auto' : 0 }} transition={{ duration: 0.6, ease: EASE }} className="overflow-hidden" id={id} hidden={!open}>
        <Photo id={p.photo} className="aspect-[4/3]" />
        <PhotoCredit id={p.photo} className="px-5 pt-2" />
      </motion.div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-5 py-2.5 text-[12px] text-primary">
        {open ? '收起照片' : '看照片'}
        <ChevronDown aria-hidden="true" strokeWidth={1.5} className={`size-4 transition-transform duration-500 ${open ? 'rotate-180' : ''}`} />
      </button>
    </div>
  )
}

/* ---------- 山岳：標高剖面＋每座山的卡片 ---------- */

export function PeaksPage() {
  const sorted = [...PEAKS].sort((a, b) => b.elevation - a.elevation)
  return (
    <>
      <section aria-labelledby="peaks-bars-title" className={wrap}>
        <SectionTitle kicker="Compare" title="和雪山比高" id="peaks-bars-title">
          點左邊的山，右邊畫出它和雪山主峰的高度差。標高照雪霸處各登山路線頁、地質景觀頁的原文。
        </SectionTitle>
        <PeakCompare peaks={sorted} />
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
            <motion.li {...RISE} key={p.name} id={`peak-${p.name}`} className="flex scroll-mt-32 flex-col overflow-hidden rounded-tile border border-hair bg-surface">
              <PeakPhoto p={p} />
              <div className="flex flex-1 flex-col p-5">
              <p className="kicker text-primary">{p.route}</p>
              <p className="mt-2 flex items-baseline justify-between gap-3">
                <span className="font-serif text-[1.2rem] font-semibold tracking-heading">{p.name}</span>
                <span className="figure text-[1.1rem] text-ink">{fmtInt.format(p.elevation)} m</span>
              </p>
              <div className="mt-3">
                <Facts facts={p.facts} show={1} />
              </div>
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
