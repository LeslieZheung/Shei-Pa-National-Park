import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { sourceLabel } from '../data/sheipaData'
import type { ViewId } from '../data/views'
import { RESEARCH, researchJump, WENSHUI, WHERE_NAME, type Fact } from '../data/wenshuiData'
import { EASE, RISE, fmtKm } from '../motion'
import { Photo, PhotoCredit } from './Photo'
import { NavLinks } from './NavLinks'
import { SectionTitle } from './SectionTitle'
import { TrailMap } from './TrailMap'
import { SpeciesSection } from './SpeciesSection'
import { WENSHUI_AREA } from '../data/speciesIndex'
import { WENSHUI_MORE } from '../data/wenshuiSpecies'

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
 * 汶水（雪霸國家公園管理處）：主視覺 → 園區數字 → 保育研究光桌 → 無障礙步道 → 園區物種。
 * 版面節奏同三個遊憩區；內容只放雪霸處公布過的事實。
 */
export function WenshuiView({ onGo, onSpecies }: { onGo: (id: ViewId) => void; onSpecies: (id: string) => void }) {
  return (
    <>
      <WenshuiHero />
      <FactStrip />
      <ResearchTable onGo={onGo} onSpecies={onSpecies} />
      <TrailSection />
      <SpeciesSection park={WENSHUI_AREA} onPark={onGo} />
      <MoreSpecies />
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
      <div className="grid gap-3 lg:grid-cols-12 lg:gap-4">
        <div className="relative min-h-[26rem] overflow-hidden rounded-tile sm:min-h-[32rem] lg:col-span-8 lg:row-span-2">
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

        <div className="rounded-tile bg-deep p-6 text-white lg:col-span-4">
          <p className="kicker text-white/75">Gateway · 旅程起點</p>
          <p className="mt-4 text-[15px] leading-[1.95] text-white/90">{WENSHUI.outside.text}</p>
          <Cite fact={WENSHUI.outside} className="mt-3 text-white/70" />
        </div>
        <div className="flex flex-col rounded-tile border border-hair bg-surface p-6 lg:col-span-4">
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

/* ---------- 步道與園區物種 ---------- */

function TrailSection() {
  const t = WENSHUI.trail
  return (
    <section id="trails" aria-labelledby="ws-trail-title" className="mx-auto max-w-7xl scroll-mt-32 px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
      <SectionTitle kicker="Wenshui · Trail · 02" title="園區無障礙步道" id="ws-trail-title" />
      <motion.div {...RISE} className="mt-8 grid gap-6 rounded-tile border border-hair bg-surface p-6 lg:grid-cols-12 lg:gap-10 lg:p-8">
        <div className="lg:col-span-4">
          <p className="kicker text-primary">Accessible · 無障礙</p>
          <h3 className="mt-2 text-[1.35rem]">{t.name}</h3>
          <p className="figure mt-3 text-[2rem] font-medium">
            {fmtKm.format(t.km)}
            <span className="ml-1 text-sm text-ink-soft">公里</span>
          </p>
          <p className="mt-4 text-[14px] leading-[1.95] text-ink-soft">{t.fact.text}</p>
          <Cite fact={t.fact} className="mt-2 text-ink-soft" />
        </div>
        <div className="mx-auto w-full max-w-xl lg:col-span-8">
          <TrailMap />
        </div>
      </motion.div>
    </section>
  )
}

/** 汶水也有、但還沒有可用授權照片的物種：文字＋出處 */
function MoreSpecies() {
  return (
    <section aria-labelledby="ws-more-title" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-10 lg:pb-24">
      <h3 id="ws-more-title" className="text-[1.15rem]">
        汶水也記錄過
        <span className="ml-2 align-middle text-[12px] font-normal tracking-normal text-ink-soft">尚無可用授權的照片，先列文字與出處</span>
      </h3>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {WENSHUI_MORE.map((m) => (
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
