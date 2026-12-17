import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { sourceLabel } from '../data/sheipaData'
import type { ViewId } from '../data/views'
import { RESEARCH, researchJump, WENSHUI, WHERE_NAME, type Fact } from '../data/wenshuiData'
import { EASE, RISE } from '../motion'
import { Photo, PhotoCredit } from './Photo'
import { NavLinks } from './NavLinks'
import { SectionTitle } from './SectionTitle'
import { SpeciesSection } from './SpeciesSection'
import { WENSHUI_AREA } from '../data/speciesIndex'
import { MoreSpecies } from './MoreSpecies'

/** 出處小連結：滑過看原文 */
function Cite({ fact, className = '' }: { fact: Fact; className?: string }) {
  return (
    <a
      href={fact.source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`原文：「${fact.source.quote}」`}
      className={`inline-flex items-center gap-0.5 text-[11px] underline decoration-current/25 underline-offset-2 hover:decoration-current ${className}`}
    >
      {sourceLabel(fact.source)}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
      <span className="sr-only">（另開新視窗）</span>
    </a>
  )
}

/**
 * 汶水（雪霸國家公園管理處）：主視覺 → 園區數字 → 保育研究光桌 → 原生植物園區 → 園區物種。
 * 版面節奏同三個遊憩區；內容只放雪霸處公布過的事實。
 */
export function WenshuiView({ onGo, onSpecies }: { onGo: (id: ViewId) => void; onSpecies: (id: string) => void }) {
  return (
    <>
      <WenshuiHero />
      <FactStrip />
      <ResearchTable onGo={onGo} onSpecies={onSpecies} />
      <GardenSection />
      <SpeciesSection park={WENSHUI_AREA} onPark={onGo} />
      <MoreSpecies area="wenshui" />
      <AlpineLink onGo={onGo} />
    </>
  )
}

/* ---------- 主視覺：照片＋屋脊水平線與湖面倒影（跟著滑鼠輕微位移） ---------- */

function WenshuiHero() {
  const reduce = useReducedMotion()
  const pointer = useMotionValue(0)
  const px = useSpring(pointer, { stiffness: 40, damping: 20 })
  const roof = useTransform(px, (v) => v * -10)
  const water = useTransform(px, (v) => v * 16)
  useEffect(() => {
    if (reduce) return
    const onMove = (e: PointerEvent) => pointer.set((e.clientX / window.innerWidth) * 2 - 1)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [pointer, reduce])

  return (
    <section aria-labelledby="ws-title" className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-8 lg:pb-14">
      <div className="grid gap-3 xl:grid-cols-12 xl:grid-rows-[auto_1fr] xl:gap-4">
        {/* 桌機：主視覺跟三個遊憩區一樣固定 50rem 高 */}
        <div className="relative min-h-[26rem] overflow-hidden rounded-tile sm:min-h-[32rem] xl:col-span-8 xl:row-span-2 xl:min-h-[50rem]">
          <Photo id="wenshui-visitor-center" eager className="absolute inset-0" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 via-40% to-transparent" />
          {/* 天空很亮：右上角直排字底下再壓一層淡暗色 */}
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-bl from-black/45 via-black/0 via-35% to-transparent" />
          {/* 屋脊水平線＋湖面倒影（裝飾） */}
          <svg aria-hidden="true" viewBox="0 0 800 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-36 h-20 w-full text-white sm:bottom-44">
            <motion.path style={reduce ? undefined : { x: roof }} d="M-40 60 H180 L210 32 H470 L500 60 H840" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <motion.g style={reduce ? undefined : { x: water }} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
              <path d="M-40 78 H700" strokeOpacity="0.3" strokeDasharray="40 12" />
              <path d="M20 92 H620" strokeOpacity="0.2" strokeDasharray="22 16" />
              <path d="M80 106 H520" strokeOpacity="0.12" strokeDasharray="12 18" />
            </motion.g>
          </svg>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
            <p className="kicker text-white/85">Wenshui · Shei-Pa Headquarters</p>
            <h1 id="ws-title" className="mt-4 text-[3.25rem] leading-[1.15] text-white sm:text-[4.5rem]">
              汶水
            </h1>
            <p className="mt-2 font-serif text-lg font-semibold tracking-heading text-white/85">{WENSHUI.name}</p>
          </motion.div>
          <div aria-hidden="true" className="absolute top-6 right-6 hidden flex-col items-center gap-3 text-white sm:flex">
            <span className="h-10 w-px bg-white/60" />
            <p className="verse text-[15px] text-white">走進汶水　愛上雪霸</p>
            <span className="h-16 w-px bg-white/60" />
          </div>
        </div>

        <div className="rounded-tile bg-deep p-6 text-white xl:col-span-4">
          <p className="kicker text-white/75">Gateway · 旅程起點</p>
          <p className="mt-4 text-[15px] leading-[1.95] text-white/90">{WENSHUI.outside.text}</p>
          <Cite fact={WENSHUI.outside} className="mt-3 text-white/70" />
        </div>
        <div className="flex flex-col rounded-tile border border-hair bg-surface p-6 xl:col-span-4">
          <p className="kicker text-primary">Place · 位置</p>
          <p className="mt-3 font-serif text-[1.2rem] font-semibold tracking-heading">{WENSHUI.place}</p>
          <p className="mt-3 text-[14px] leading-[1.95] text-ink-soft">{WENSHUI.intro.text}</p>
          <Cite fact={WENSHUI.intro} className="mt-3 text-ink-soft" />
          <div className="mt-4">
            <NavLinks view="wenshui" />
          </div>
          {WENSHUI.elevation && (
            <div className="mt-auto pt-4 text-[12px] text-ink-soft">
              <p>
                海拔：汶水遊客中心標高約 <span className="figure">{WENSHUI.elevation.value}</span> 公尺
              </p>
              <Cite fact={{ text: '', source: WENSHUI.elevation.source }} className="mt-1 text-ink-soft" />
            </div>
          )}
        </div>
      </div>
      <PhotoCredit id="wenshui-visitor-center" className="mt-3" />
    </section>
  )
}

/* ---------- 園區數字（髮絲線分隔；每個數字附出處） ---------- */

function FactStrip() {
  return (
    <section aria-label="汶水園區數字" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
      <dl className="grid border-y border-hair sm:grid-cols-3">
        {WENSHUI.facts.map((f, i) => (
          <motion.div {...RISE} key={f.label} className={`py-6 sm:px-6 ${i > 0 ? 'border-t border-hair sm:border-t-0 sm:border-l' : 'sm:pl-0'}`}>
            <dt className="kicker text-primary">{f.label}</dt>
            <dd className="mt-2">
              <span className="figure text-[2rem] font-medium text-ink">{f.value}</span>
              {f.unit && <span className="ml-1 text-sm text-ink-soft">{f.unit}</span>}
              <p className="mt-2 text-[13px] leading-[1.85] text-ink-soft">{f.fact.text}</p>
              <Cite fact={f.fact} className="mt-2 text-ink-soft" />
            </dd>
          </motion.div>
        ))}
      </dl>
    </section>
  )
}

/* ---------- 保育研究光桌：霧面看片台＋刻度尺，點選切換研究 ---------- */

function ResearchTable({ onGo, onSpecies }: { onGo: (id: ViewId) => void; onSpecies: (id: string) => void }) {
  const [sel, setSel] = useState(RESEARCH[0].id)
  const r = RESEARCH.find((x) => x.id === sel) ?? RESEARCH[0]
  const jump = researchJump(r)

  return (
    <section id="research" aria-labelledby="lt-title" className="mx-auto max-w-7xl scroll-mt-32 px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
      <SectionTitle kicker="Wenshui · Research · 01" title="保育研究光桌" id="lt-title">
        管理處在汶水，也在國家公園各區做調查與監測。點左邊的片子，在光桌上看研究的數字；數字都連到雪霸處的原文。
      </SectionTitle>

      <div className="mt-8 grid gap-4 lg:grid-cols-[18rem_1fr]">
        <div role="tablist" aria-label="研究" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {RESEARCH.map((x, i) => {
            const on = x.id === sel
            return (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="lt-panel"
                onClick={() => setSel(x.id)}
                className={`min-w-56 rounded-tile border px-4 py-3 text-left transition-colors duration-500 ease-sp lg:min-w-0 ${
                  on ? 'border-primary bg-primary text-white' : 'border-hair bg-surface text-ink hover:border-primary/40'
                }`}
              >
                <span className={`kicker block ${on ? 'text-white/80' : 'text-primary'}`}>
                  {String(i + 1).padStart(2, '0')} · {WHERE_NAME[x.where]}
                </span>
                <span className="mt-1 block font-serif text-[15px] font-semibold tracking-heading">{x.title}</span>
              </button>
            )
          })}
        </div>

        {/* 看片台 */}
        <div id="lt-panel" role="tabpanel" className="glass relative overflow-hidden p-6 sm:p-8">
          {/* 上緣刻度尺 */}
          <svg aria-hidden="true" className="absolute inset-x-0 top-0 h-3 w-full text-ink/40" preserveAspectRatio="none" viewBox="0 0 200 12">
            {Array.from({ length: 41 }, (_, i) => (
              <line key={i} x1={i * 5} x2={i * 5} y1="0" y2={i % 5 === 0 ? 10 : 5} stroke="currentColor" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_30%_20%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_70%)]" />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5, ease: EASE }} className="relative">
              <p className="kicker text-primary">
                {WHERE_NAME[r.where]} · {r.period}
              </p>
              <h3 className="mt-3 text-[1.5rem] leading-[1.45]">{r.title}</h3>
              <p className="mt-1 text-[13px] text-ink-soft">{r.by}</p>

              <dl className="mt-6 grid gap-4 border-t border-hair pt-6 sm:grid-cols-3">
                {r.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="text-[12px] text-ink-soft">{m.label}</dt>
                    <dd className="figure mt-1 text-[1.6rem] leading-tight font-medium text-ink">{m.value}</dd>
                    <dd className="mt-1">
                      <Cite fact={m.fact} className="text-ink-soft" />
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-6 max-w-2xl text-[14px] leading-[1.95] text-ink-soft">{r.summary.text}</p>
              <Cite fact={r.summary} className="mt-2 text-ink-soft" />

              {jump && r.where !== 'wenshui' && (
                <button
                  type="button"
                  onClick={() => ('species' in jump ? onSpecies(jump.species) : onGo(jump.view))}
                  className="group mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[13px] text-white"
                >
                  {jump.label}
                  <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ---------- 原生植物園區：湖景照片＋從外來植栽到原生植物的四個階段 ---------- */

function GardenSection() {
  const g = WENSHUI.garden
  return (
    <section id="garden" aria-labelledby="ws-garden-title" className="mx-auto max-w-7xl scroll-mt-32 px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
      <SectionTitle kicker="Wenshui · Native Garden · 02" title="原生植物園區" id="ws-garden-title">
        {g.lead.text}
        <Cite fact={g.lead} className="ml-2 align-baseline text-ink-soft" />
      </SectionTitle>
      <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-10">
        <motion.div {...RISE} className="lg:col-span-7">
          <Photo id={g.photo} className="aspect-[4/3] rounded-tile" />
          <PhotoCredit id={g.photo} className="mt-3" />
        </motion.div>
        <ol className="border-t border-hair lg:col-span-5">
          {g.steps.map((st, i) => (
            <motion.li {...RISE} key={st.title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-hair py-5">
              <span aria-hidden="true" className="figure pt-0.5 text-[1.35rem] text-primary">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <p className="kicker text-ink-soft">{st.when}</p>
                <h3 className="mt-1 text-[1.1rem]">{st.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.9] text-ink-soft">{st.fact.text}</p>
                <Cite fact={st.fact} className="mt-1.5 text-ink-soft" />
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}


/* ---------- 往高海拔區（使用者 2026/12/17：高海拔獨立一區，從汶水也連得過去） ---------- */

function AlpineLink({ onGo }: { onGo: (id: ViewId) => void }) {
  return (
    <section aria-label="前往高海拔區" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-10 lg:pb-28">
      <motion.button
        {...RISE}
        type="button"
        onClick={() => onGo('alpine')}
        className="group grid w-full overflow-hidden rounded-tile border border-hair bg-surface text-left transition-colors duration-700 ease-sp hover:border-accent sm:grid-cols-[16rem_1fr]"
      >
        <Photo id="alpine-cirque" zoomOnHover className="min-h-40" />
        <span className="flex flex-col p-6">
          <span className="kicker text-primary">Alpine · 3,000 m+</span>
          <span className="mt-2 font-serif text-[1.35rem] font-semibold tracking-heading text-ink">高海拔區：雪山・圈谷・翠池</span>
          <span className="mt-2 text-[13px] leading-[1.85] text-ink-soft">冰河留下的圈谷、高山天氣、山屋床位與高山物種，另成一區。</span>
          <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[13px] text-primary">
            前往高海拔區
            <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
          </span>
        </span>
      </motion.button>
    </section>
  )
}
