import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { elevationKicker } from '../data/derive'
import { PARK_BY_ID, type ParkId } from '../data/sheipaData'
import type { ViewId } from '../data/views'
import { WENSHUI } from '../data/wenshuiData'
import type { Lens } from '../lens'
import { RISE } from '../motion'
import { DAY_FROM, DAY_PRESETS, DAY_TO, dayGlow, hhmm } from '../daylight'
import { HomeHero } from './HomeHero'
import { Photo } from './Photo'
import { ResearchStrip } from './ResearchStrip'
import { SectionTitle } from './SectionTitle'

const PARK_CARDS: readonly ParkId[] = ['wuling', 'xuejian', 'guanwu']

/**
 * 首頁（總覽）：四線光影畫布＋天光時刻微調器 → 四境卡片（汶水為樞紐）→ 跨區研究連線。
 * 懸停卡片＝畫布那一條線亮起加粗、背景光暈預覽該區色調；點了切到那一區。
 */
export function HomeView({ lens, onGo, onSpecies }: { lens: Lens; onGo: (id: ViewId) => void; onSpecies: (id: string) => void }) {
  const [minutes, setMinutes] = useState(9 * 60)
  const [hovered, setHovered] = useState<ViewId | null>(null)

  // 背景光暈（<html> 的 --glow-a／--glow-b，已登記成可漸變）：懸停＝該區色調，其他時候跟著天光時刻。
  // 夜觀模式不動（夜觀有自己的光暈）；離開首頁時還原。
  useEffect(() => {
    if (lens === 'night') return
    const root = document.documentElement.style
    const tokens = hovered === null || hovered === 'home' ? null : hovered === 'wenshui' ? WENSHUI.tokens : PARK_BY_ID[hovered].tokens
    const glow = dayGlow(minutes)
    root.setProperty('--glow-a', tokens ? tokens.glowA : glow.a)
    root.setProperty('--glow-b', tokens ? tokens.glowB : glow.b)
  }, [hovered, minutes, lens])
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('--glow-a')
      document.documentElement.style.removeProperty('--glow-b')
    },
    [],
  )
  useEffect(() => {
    if (lens === 'night') {
      document.documentElement.style.removeProperty('--glow-a')
      document.documentElement.style.removeProperty('--glow-b')
    }
  }, [lens])

  return (
    <>
      {/* 序章：四線畫布 */}
      <section aria-labelledby="home-title" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="kicker text-primary">Shei-Pa National Park · Overview</p>
            <h1 id="home-title" className="mt-4 text-[2.5rem] leading-[1.25] sm:text-[3.5rem]">
              一處起點，三座山林
            </h1>
            <p className="mt-4 text-[15px] leading-[1.95] text-ink-soft">
              從苗栗汶水的雪霸國家公園管理處出發，往上分成武陵、雪見、觀霧三個遊憩區。滑過或點選線條與下方卡片，可以進入各區。
            </p>
          </div>
          <DayDial minutes={minutes} onChange={setMinutes} />
        </div>
        <div className="mt-6 overflow-hidden rounded-tile border border-hair bg-surface">
          <HomeHero minutes={minutes} hovered={hovered} onHover={setHovered} onGo={onGo} />
        </div>
        <p className="mt-2 text-[11px] text-ink-soft">線條是示意圖：三條線只依各區遊客中心（代表地點）的官方海拔排高低，不按比例；光影隨所選時刻變化，不是實際日照。</p>
      </section>

      {/* 四境卡片 */}
      <section aria-labelledby="realms-title" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
        <SectionTitle kicker="Four realms · 01" title="四境" id="realms-title">
          管理處在山腳，三個遊憩區分布在不同的海拔與流域。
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
        </div>
      </section>

      <ResearchStrip onGo={onGo} onSpecies={onSpecies} />
    </>
  )
}

/** 天光時刻微調器：滑桿＋三個時段 */
function DayDial({ minutes, onChange }: { minutes: number; onChange: (m: number) => void }) {
  return (
    <div className="glass w-full p-4 lg:w-80">
      <div className="flex items-baseline justify-between">
        <label htmlFor="day-dial" className="kicker text-primary">
          Daylight · 天光時刻
        </label>
        <span className="figure text-xl font-medium text-ink" aria-live="polite">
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
        className="mt-3 w-full accent-[var(--color-primary)]"
      />
      <div className="mt-2 flex justify-between text-[12px]">
        {DAY_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onChange(p.minutes)}
            aria-pressed={minutes === p.minutes}
            className={`rounded-full px-2.5 py-0.5 transition-colors duration-500 ${minutes === p.minutes ? 'bg-primary text-white' : 'text-ink-soft hover:text-primary'}`}
          >
            {p.label} <span className="figure">{hhmm(p.minutes)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
