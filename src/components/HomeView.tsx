import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { elevationKicker } from '../data/derive'
import { PARK_BY_ID, type ParkId } from '../data/sheipaData'
import { VIEW_TOKENS, type ViewId } from '../data/views'
import { WENSHUI } from '../data/wenshuiData'
import type { Lens } from '../lens'
import { RISE } from '../motion'
import { AMBIENT, ambientWeights, DAY_FROM, DAY_PRESETS, DAY_TO, hhmm } from '../daylight'
import { HomeHero } from './HomeHero'
import { ParkMap } from './ParkMap'
import { Photo } from './Photo'
import { ResearchStrip } from './ResearchStrip'
import { SectionTitle } from './SectionTitle'

const PARK_CARDS: readonly ParkId[] = ['wuling', 'xuejian', 'guanwu']

/**
 * 首頁（總覽）：四線光影畫布＋天光時刻微調器 → 園區位置圖 → 五區卡片（汶水為樞紐）→ 跨區研究連線。
 * 懸停卡片＝畫布那一條線亮起加粗、背景光暈預覽該區色調；點了切到那一區。
 */
export function HomeView({ lens, onGo, onSpecies }: { lens: Lens; onGo: (id: ViewId) => void; onSpecies: (id: string) => void }) {
  const [minutes, setMinutes] = useState(9 * 60)
  const [hovered, setHovered] = useState<ViewId | null>(null)

  // 背景光暈（<html> 的 --glow-a／--glow-b，已登記成可漸變）：懸停＝暫時換成該區色調，移開還原。
  // 夜觀模式不動（夜觀有自己的光暈）；離開首頁時還原。
  useEffect(() => {
    const root = document.documentElement.style
    const tokens = lens === 'night' || hovered === null || hovered === 'home' ? null : hovered === 'wenshui' ? WENSHUI.tokens : hovered === 'alpine' ? VIEW_TOKENS.alpine : PARK_BY_ID[hovered].tokens
    if (tokens) {
      root.setProperty('--glow-a', tokens.glowA)
      root.setProperty('--glow-b', tokens.glowB)
    } else {
      root.removeProperty('--glow-a')
      root.removeProperty('--glow-b')
    }
  }, [hovered, lens])
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('--glow-a')
      document.documentElement.style.removeProperty('--glow-b')
    },
    [],
  )

  return (
    <>
      {/* 序章：全幅漫射光＋水墨層巒（沒有外框，直接融入底色） */}
      <section aria-labelledby="home-title" className="relative">
        <AmbientLight minutes={minutes} lens={lens} />
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="kicker text-primary">Shei-Pa National Park · Overview</p>
            <h1 id="home-title" className="mt-4 text-[2.5rem] leading-[1.25] sm:text-[3.5rem]">
              一處起點，三座山林
            </h1>
            <p className="mt-4 text-[15px] leading-[1.95] text-ink-soft">
              雪霸國家公園管理處設在苗栗汶水（不在國家公園範圍內），是認識雪霸的起點；園區裡有武陵、雪見、觀霧三個遊憩區，以及雪山主峰、圈谷一帶的高海拔區。滑過或點選山巒與下方卡片，可以進入各區。
            </p>
          </div>
          <DayDial minutes={minutes} onChange={setMinutes} />
        </div>
        <div className="mt-8 sm:mt-4">
          <HomeHero hovered={hovered} onHover={setHovered} onGo={onGo} />
        </div>
        </div>
      </section>

      <ParkMap hovered={hovered} onHover={setHovered} onGo={onGo} />

      {/* 五區卡片 */}
      <section aria-labelledby="realms-title" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
        <SectionTitle kicker="Five areas · 02" title="五區" id="realms-title">
          管理處在園區外的汶水；三個遊憩區分布在不同的海拔與流域，雪山主峰一帶的高海拔區另成一區。卡片上是整個遊憩區的海拔範圍，上方山巒標的是各區遊客中心（觀霧為山椒魚生態中心）的標高。
        </SectionTitle>
        <div className="mt-8 grid gap-3 lg:grid-cols-12 lg:gap-4" onPointerLeave={() => setHovered(null)}>
          <motion.button
            {...RISE}
            type="button"
            onClick={() => onGo('wenshui')}
            onPointerEnter={() => setHovered('wenshui')}
            onFocus={() => setHovered('wenshui')}
            onBlur={() => setHovered(null)}
            className="group flex flex-col rounded-tile p-6 text-left text-white sm:p-8 lg:col-span-5 lg:row-span-3"
            style={{ backgroundColor: WENSHUI.tokens.primary }}
          >
            <p className="kicker text-white/75">Wenshui · Hub</p>
            <h3 className="mt-4 text-[2.25rem] text-white sm:text-[2.75rem]">{WENSHUI.short}</h3>
            <p className="mt-1 font-serif text-[15px] font-semibold tracking-heading text-white/85">{WENSHUI.name}</p>
            <p className="mt-1 text-[13px] text-white/70">{WENSHUI.place}</p>
            <p className="mt-5 text-[14px] leading-[1.95] text-white/85">{WENSHUI.intro.text}</p>
            <svg aria-hidden="true" viewBox="0 0 300 60" className="mt-auto w-full pt-8 text-white/50">
              <path d="M0 40 H60 L72 26 H190 L202 40 H300" fill="none" stroke="currentColor" strokeWidth="1" />
              <path d="M0 48 H260" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="18 8" />
            </svg>
            <span className="mt-4 inline-flex items-center gap-2 text-[14px] text-white">
              進入汶水
              <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
            </span>
          </motion.button>

          {PARK_CARDS.map((id) => {
            const p = PARK_BY_ID[id]
            return (
              <motion.button
                {...RISE}
                key={id}
                type="button"
                onClick={() => onGo(id)}
                onPointerEnter={() => setHovered(id)}
                onFocus={() => setHovered(id)}
                onBlur={() => setHovered(null)}
                className={`group grid grid-cols-[7rem_1fr] overflow-hidden rounded-tile border text-left transition-colors duration-700 ease-sp sm:grid-cols-[11rem_1fr] lg:col-span-7 ${
                  hovered === id ? 'border-accent bg-surface' : 'border-hair bg-surface'
                }`}
              >
                <Photo id={p.photos.hero} zoomOnHover className="min-h-32 sm:min-h-36" />
                <span className="flex flex-col p-5 sm:p-6">
                  <span className="kicker" style={{ color: p.tokens.primary }}>
                    {elevationKicker(p)}
                  </span>
                  <span className="mt-2 font-serif text-[1.35rem] font-semibold tracking-heading text-ink">{p.fullName}</span>
                  <span className="mt-1 text-[13px] text-ink-soft">{p.verse}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-3 text-[13px]" style={{ color: p.tokens.primary }}>
                    進入{p.name}
                    <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
                  </span>
                </span>
              </motion.button>
            )
          })}

          <motion.button
            {...RISE}
            type="button"
            onClick={() => onGo('alpine')}
            onPointerEnter={() => setHovered('alpine')}
            onFocus={() => setHovered('alpine')}
            onBlur={() => setHovered(null)}
            className="group grid overflow-hidden rounded-tile text-left text-white sm:grid-cols-[1fr_18rem] lg:col-span-12"
            style={{ backgroundColor: VIEW_TOKENS.alpine.primary }}
          >
            <span className="flex flex-col p-6 sm:p-8">
              <span className="kicker text-white/75">Alpine · 3,000 m+</span>
              <span className="mt-3 font-serif text-[1.75rem] font-semibold tracking-heading">高海拔區</span>
              <span className="mt-1 text-[14px] text-white/80">雪山・圈谷・翠池：冰河地形、高山天氣、山屋與高山物種</span>
              <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[14px]">
                進入高海拔區
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
              </span>
            </span>
            <Photo id="alpine-cirque" zoomOnHover className="min-h-40" />
          </motion.button>
        </div>
      </section>

      <ResearchStrip onGo={onGo} onSpecies={onSpecies} />
    </>
  )
}

/** 天光時刻微調器：1px 髮絲線＋透明微霧；滑桿 1.5px 細線＋小圓點（index.css 的 .sp-range） */
function DayDial({ minutes, onChange }: { minutes: number; onChange: (m: number) => void }) {
  return (
    <div className="w-full rounded-tile border border-hair bg-base/30 px-4 py-3 backdrop-blur-sm lg:w-72">
      <div className="flex items-baseline justify-between">
        <label htmlFor="day-dial" className="kicker text-ink-soft">
          Daylight · 天光時刻
        </label>
        <span className="figure text-[17px] text-ink" aria-live="polite">
          {hhmm(minutes)}
        </span>
      </div>
      <input
        id="day-dial"
        type="range"
        min={DAY_FROM}
        max={DAY_TO}
        step={15}
        value={minutes}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={hhmm(minutes)}
        className="sp-range mt-2 w-full"
        style={{ ['--p' as string]: `${((minutes - DAY_FROM) / (DAY_TO - DAY_FROM)) * 100}%` }}
      />
      <div className="mt-1.5 flex justify-between text-[11px]">
        {DAY_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onChange(p.minutes)}
            aria-pressed={minutes === p.minutes}
            className={`transition-colors duration-500 ${minutes === p.minutes ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            {p.label} <span className="figure">{hhmm(p.minutes)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * 全幅漫射光（使用者 2026/12/15）：三團大範圍徑向漸層＋高斯模糊，跟著天光時刻在晨霧、正午、暮色之間流動（1 秒漸變）。
 * 示意用，不是實際日照；夜觀模式只留很淡的一層。
 */
function AmbientLight({ minutes, lens }: { minutes: number; lens: Lens }) {
  const w = ambientWeights(minutes)
  const k = lens === 'night' ? 0.3 : 1
  const blob = 'absolute rounded-full blur-[100px] transition-[opacity,transform] duration-1000 ease-sp'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-28 -z-10 h-[46rem] overflow-hidden">
      {/* 晨霧：左側低角度 */}
      <div
        className={`${blob} -left-[15%] top-[30%] h-[28rem] w-[60%]`}
        style={{ background: `radial-gradient(closest-side, ${AMBIENT.morning}, transparent)`, opacity: w.morning * k, transform: `translateX(${(w.morning - 1) * 8}%)` }}
      />
      {/* 正午：上方灑落 */}
      <div
        className={`${blob} left-[15%] -top-[12%] h-[30rem] w-[70%]`}
        style={{ background: `radial-gradient(closest-side, ${AMBIENT.noon}, transparent)`, opacity: w.noon * k, transform: `translateY(${(w.noon - 1) * 10}%)` }}
      />
      {/* 暮色：右側斜向，琥珀＋晚霞赭石兩層 */}
      <div
        className={`${blob} -right-[12%] top-[18%] h-[28rem] w-[55%]`}
        style={{ background: `radial-gradient(closest-side, ${AMBIENT.duskA}, transparent)`, opacity: w.dusk * k, transform: `translateX(${(1 - w.dusk) * 8}%)` }}
      />
      <div
        className={`${blob} right-[8%] top-[40%] h-[22rem] w-[42%]`}
        style={{ background: `radial-gradient(closest-side, ${AMBIENT.duskB}, transparent)`, opacity: w.dusk * k, transform: `translateY(${(1 - w.dusk) * 10}%)` }}
      />
    </div>
  )
}
