import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import { monotonePath } from '../curve'
import { EASE, fmtInt } from '../motion'

const W = 240
const H = 56
const PAD = 4

type Props = {
  /** 沿途節點的海拔（公尺），至少 2 個 */
  data: readonly number[]
  /** 給螢幕閱讀器的名稱，例如步道名稱 */
  label?: string
  className?: string
}

/**
 * 步道卡片上的海拔剖面小圖：平滑三次貝茲曲線（單調，不畫出不存在的山頭）。
 * 線條與填色都用 CSS 變數 --color-primary／--color-accent，換園區時跟著主題色 0.8 秒漸變。
 */
export function ElevationSparkline({ data, label, className = '' }: Props) {
  const gid = useId()
  const reduce = useReducedMotion()
  if (data.length < 2) return null

  const lo = Math.min(...data)
  const hi = Math.max(...data)
  const span = Math.max(hi - lo, 150) // 落差不到 150 公尺的步道畫得平緩，不誇大坡度
  const pts = data.map((v, i) => ({
    x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
    y: PAD + (1 - (v - lo) / span) * (H - PAD * 2),
  }))
  const line = monotonePath(pts)
  const area = `${line} L${W - PAD} ${H} L${PAD} ${H} Z`
  const top = data.indexOf(hi)
  const name = `${label ?? ''}海拔剖面示意：最低約 ${fmtInt.format(lo)} 公尺，最高約 ${fmtInt.format(hi)} 公尺`

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`block h-14 w-full overflow-visible ${className}`} role="img" aria-label={name}>
      <defs>
        {/* 線：沿路由輔色漸到主色；樣式寫在 style 才吃得到 CSS 變數的轉場 */}
        <linearGradient id={`${gid}l`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: 'var(--color-accent)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-primary)' }} />
        </linearGradient>
        <linearGradient id={`${gid}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0.22 }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill={`url(#${gid}a)`}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={`url(#${gid}l)`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: EASE }}
      />
      <circle cx={pts[top].x} cy={pts[top].y} r="3" style={{ fill: 'var(--color-primary)' }} />
    </svg>
  )
}
