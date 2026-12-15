import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import type { Park } from '../data/sheipaData'
import { altimeterRange } from '../data/derive'
import { fmtInt } from '../motion'

/**
 * 右側固定式海拔高度計：捲動深度 0～100% 線性換算成 low～high 公尺。
 * 數字用彈簧追（阻尼高、不回彈），切換園區時一樣平順地滾到新的範圍。
 */
export function Altimeter({ park }: { park: Park }) {
  const { low, high } = altimeterRange(park)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 28, restDelta: 0.0005 })
  const elevation = useSpring(low.elevation, { stiffness: 70, damping: 24 })

  // 範圍跟著園區換：用 ref 記住最新的範圍，捲動事件裡讀
  const range = useRef({ low: low.elevation, high: high.elevation })
  useEffect(() => {
    range.current = { low: low.elevation, high: high.elevation }
    const p = scrollYProgress.get()
    elevation.set(low.elevation + p * (high.elevation - low.elevation))
  }, [low.elevation, high.elevation, scrollYProgress, elevation])

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const r = range.current
    elevation.set(r.low + p * (r.high - r.low))
  })

  // 數字直接寫進 DOM（每一格都 setState 太浪費）
  const tall = useRef<HTMLSpanElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  useMotionValueEvent(elevation, 'change', (v) => {
    const t = fmtInt.format(Math.round(v))
    if (tall.current) tall.current.textContent = t
    if (pill.current) pill.current.textContent = t
  })
  const markerTop = useTransform(progress, [0, 1], ['100%', '0%'])
  const initial = fmtInt.format(low.elevation)

  return (
    <>
      {/* 桌機：右側直立刻度 */}
      <aside
        aria-label="海拔高度計（依捲動深度換算）"
        className="fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 2xl:flex"
      >
        <div className="text-right">
          <p className="kicker text-[10px]">Summit</p>
          <p className="font-serif text-[12px] font-semibold tracking-heading text-ink">{high.name}</p>
          <p className="figure text-[11px] text-ink-soft">{fmtInt.format(high.elevation)} m</p>
        </div>
        <div className="relative mr-1 h-[38vh] w-px bg-ink/20">
          {/* 刻度 */}
          {Array.from({ length: 11 }, (_, i) => (
            <span key={i} className={`absolute right-0 h-px bg-ink/25 ${i % 5 === 0 ? 'w-3' : 'w-1.5'}`} style={{ top: `${i * 10}%` }} />
          ))}
          <motion.div className="absolute right-0 flex -translate-y-1/2 items-center gap-2" style={{ top: markerTop }}>
            <span className="glass flex items-baseline gap-1 px-2.5 py-1 whitespace-nowrap">
              <span ref={tall} className="figure text-[15px] font-semibold text-primary">
                {initial}
              </span>
              <span className="figure text-[10px] text-ink-soft">m</span>
            </span>
            <span className="h-px w-4 bg-primary" />
            <span className="size-2 rounded-full border border-primary bg-base" />
          </motion.div>
        </div>
        <div className="text-right">
          <p className="kicker text-[10px]">Base</p>
          <p className="font-serif text-[12px] font-semibold tracking-heading text-ink">{low.name}</p>
          <p className="figure text-[11px] text-ink-soft">{fmtInt.format(low.elevation)} m</p>
        </div>
      </aside>

      {/* 手機、平板：右下角小標籤 */}
      <div className="glass fixed right-4 bottom-4 z-30 hidden items-center sm:flex gap-2 px-3 py-2 2xl:hidden" aria-hidden="true">
        <span className="kicker text-[9px]">Alt.</span>
        <span ref={pill} className="figure text-[14px] font-semibold text-primary">
          {initial}
        </span>
        <span className="figure text-[10px] text-ink-soft">m</span>
      </div>
    </>
  )
}
