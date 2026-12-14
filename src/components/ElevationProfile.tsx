import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import type { Trail } from '../data/sheipaData'
import { EASE, fmtInt, fmtKm } from '../motion'

const W = 320
const H = 112
const PAD = { top: 14, right: 10, bottom: 22, left: 10 }

/** 單調三次曲線（Fritsch–Carlson）：曲線不會超出相鄰兩點，剖面不會多出不存在的山頭 */
function monotonePath(pts: { x: number; y: number }[]): string {
  const n = pts.length
  if (n < 2) return ''
  const dx: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1].x - pts[i].x)
    m.push((pts[i + 1].y - pts[i].y) / (dx[i] || 1))
  }
  const t: number[] = [m[0]]
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2)
  t.push(m[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
      continue
    }
    const a = t[i] / m[i]
    const b = t[i + 1] / m[i]
    const s = a * a + b * b
    if (s > 9) {
      const k = 3 / Math.sqrt(s)
      t[i] = k * a * m[i]
      t[i + 1] = k * b * m[i]
    }
  }
  const r = (v: number) => Math.round(v * 10) / 10
  let d = `M${r(pts[0].x)} ${r(pts[0].y)}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${r(pts[i].x + h)} ${r(pts[i].y + t[i] * h)} ${r(pts[i + 1].x - h)} ${r(pts[i + 1].y - t[i + 1] * h)} ${r(pts[i + 1].x)} ${r(pts[i + 1].y)}`
  }
  return d
}

/** 極簡海拔爬升曲線：由 trail.profile（10 個節點）動態畫出；實心點＝官方數字，空心點＝推估 */
export function ElevationProfile({ trail }: { trail: Trail }) {
  const gid = useId()
  const reduce = useReducedMotion()
  const nodes = trail.profile
  const els = nodes.map((n) => n.elevation)
  const lo = Math.min(...els)
  const hi = Math.max(...els)
  const span = Math.max(hi - lo, 40) // 落差很小的步道也留一點坡度，不畫成一條直線
  const maxKm = nodes[nodes.length - 1].km || 1
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const pts = nodes.map((n) => ({
    x: PAD.left + (n.km / maxKm) * innerW,
    y: PAD.top + (1 - (n.elevation - lo) / span) * innerH,
  }))
  const line = monotonePath(pts)
  const base = H - PAD.bottom
  const area = `${line} L${pts[pts.length - 1].x} ${base} L${pts[0].x} ${base} Z`
  const gain = hi - nodes[0].elevation
  const label = `${trail.name}海拔剖面：起點 ${fmtInt.format(nodes[0].elevation)} 公尺，終點 ${fmtInt.format(
    nodes[nodes.length - 1].elevation,
  )} 公尺，最高 ${fmtInt.format(hi)} 公尺，全長 ${fmtKm.format(maxKm)} 公里`

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible text-primary" role="img" aria-label={label}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* 基準線 */}
        <line x1={PAD.left} x2={W - PAD.right} y1={base} y2={base} className="stroke-line" strokeWidth="1" />
        <motion.path
          d={area}
          fill={`url(#${gid})`}
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE }}
        />
        {nodes.map((n, i) =>
          n.basis === 'estimated' ? (
            <circle key={i} cx={pts[i].x} cy={pts[i].y} r="2" className="fill-surface" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
          ) : (
            <circle key={i} cx={pts[i].x} cy={pts[i].y} r="3" fill="currentColor" />
          ),
        )}
        {/* 起點、最高點的海拔數字 */}
        <text x={PAD.left} y={H - 6} className="figure fill-ink-soft" fontSize="9">
          {fmtInt.format(nodes[0].elevation)} m
        </text>
        <text x={W - PAD.right} y={H - 6} textAnchor="end" className="figure fill-ink-soft" fontSize="9">
          {fmtKm.format(maxKm)} km
        </text>
        <text
          x={pts[els.indexOf(hi)].x}
          y={pts[els.indexOf(hi)].y - 6}
          textAnchor={els.indexOf(hi) === nodes.length - 1 ? 'end' : 'middle'}
          className="figure fill-primary"
          fontSize="9"
          fontWeight="600"
        >
          {fmtInt.format(hi)} m
        </text>
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-soft">
        <span className="figure">爬升約 {fmtInt.format(Math.max(gain, 0))} m</span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          公布數字
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-1.5 rounded-full border border-primary/50" />
          依距離推估
        </span>
      </figcaption>
    </figure>
  )
}
