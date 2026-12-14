import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { RIDGE_VIEWBOX, type Park } from '../data/sheipaData'
import { EASE, PARK_TRANSITION, fmtInt } from '../motion'

/** 封閉的稜線剪影 → 只有上緣那條線（畫等高線用） */
function openLine(path: string) {
  return path.replace(/^M0 \d+ L/, 'M').replace(/ L\d+ \d+ Z$/, '')
}

/** 等高線往下平移的距離（SVG 座標）：越下面越淡 */
const CONTOURS = [22, 46, 72, 100]

/**
 * 稜線帶：三區的山稜剪影（點數相同，切換時逐點形變 0.8 秒）＋幾條等高線。
 * 視差：等高線跟著滑鼠左右、跟著捲動上下，層次越遠動得越少。
 */
export function RidgeBand({ park }: { park: Park }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { width, height } = RIDGE_VIEWBOX

  // 滑鼠：-1～1，彈簧跟隨（阻尼高、不回彈）
  const pointer = useMotionValue(0)
  const px = useSpring(pointer, { stiffness: 40, damping: 20 })
  useEffect(() => {
    if (reduce) return
    const onMove = (e: PointerEvent) => pointer.set((e.clientX / window.innerWidth) * 2 - 1)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [pointer, reduce])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const near = useTransform(px, (v) => v * -14)
  const far = useTransform(px, (v) => v * -6)
  const lift = useTransform(scrollYProgress, [0, 1], [18, -18])

  const line = openLine(park.ridge.path)

  return (
    <div ref={ref} className="relative w-full overflow-hidden pt-16" aria-hidden="true">
      <div className="relative aspect-[1440/320] min-h-40 w-full">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-primary">
          {/* 遠景：淡淡的大面積 */}
          <motion.g style={reduce ? undefined : { x: far, y: lift }}>
            <motion.path
              initial={false}
              animate={{ d: park.ridge.path }}
              transition={PARK_TRANSITION}
              fill="currentColor"
              fillOpacity="0.07"
              transform="translate(0 -26) scale(1 1.08)"
            />
          </motion.g>
          {/* 等高線 */}
          <motion.g style={reduce ? undefined : { x: near }}>
            {CONTOURS.map((dy, i) => (
              <motion.path
                key={dy}
                initial={false}
                animate={{ d: line }}
                transition={PARK_TRANSITION}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.22 - i * 0.04}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                transform={`translate(0 ${dy})`}
              />
            ))}
          </motion.g>
          {/* 主稜線剪影 */}
          <motion.path initial={false} animate={{ d: park.ridge.path }} transition={PARK_TRANSITION} fill="currentColor" fillOpacity="0.14" />
          <motion.path
            initial={false}
            animate={{ d: line }}
            transition={PARK_TRANSITION}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* 山峰標註：HTML 疊在百分比位置上（SVG 拉伸時字不會變形） */}
        <AnimatePresence mode="popLayout">
          {park.ridge.peaks.map((pk) => (
            <motion.div
              key={`${park.id}-${pk.name}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
              className="absolute hidden -translate-x-1/2 -translate-y-full flex-col items-center pb-2 sm:flex"
              style={{ left: `${(pk.x / width) * 100}%`, top: `${(pk.y / height) * 100}%` }}
            >
              <span className="font-serif text-[13px] font-semibold tracking-heading whitespace-nowrap text-ink">{pk.name}</span>
              <span className="figure text-[11px] text-ink-soft">{fmtInt.format(pk.elevation)} m</span>
              <span className="mt-1.5 h-5 w-px bg-ink/25" />
              <span className="size-1.5 rounded-full bg-accent" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <p className="mx-auto max-w-7xl px-6 pt-4 text-[11px] text-ink-soft lg:px-10">{park.ridge.description}；山峰標高依雪霸國家公園管理處公告。</p>
    </div>
  )
}
