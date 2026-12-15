import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import { PARK_BY_ID, type ParkId } from '../data/sheipaData'
import { WENSHUI } from '../data/wenshuiData'
import { fmtInt, PARK_TRANSITION } from '../motion'
import type { ViewId } from '../data/views'
import { dayGlow, dayProgress } from '../daylight'

/* ---------- 四線：汶水的水平線＋三區往右上延伸的等高線 ---------- */

const W = 1440
const H = 560
/** 汶水那條水平線的高度與交會點 */
const BASE_Y = 470
const HUB_X = 420
const PARK_LINES: readonly ParkId[] = ['wuling', 'xuejian', 'guanwu']

/** 依遊客中心（代表地點）的官方海拔排順序：越高越上面（等距排開，字才不會疊在一起；只排高低，不按比例） */
const BY_HEIGHT = [...PARK_LINES].sort((a, b) => PARK_BY_ID[a].elevation.landmark.elevation - PARK_BY_ID[b].elevation.landmark.elevation)
function parkY(id: ParkId) {
  return 330 - BY_HEIGHT.indexOf(id) * 100
}

/** 從交會點往右上的平滑曲線，中段各有不同的起伏（只是示意，不是實際等高線） */
function parkPath(id: ParkId) {
  const y = parkY(id)
  const k = BY_HEIGHT.indexOf(id)
  // 越高的線越早往上爬（三條不交叉），中段各帶一點起伏
  const x1 = HUB_X + 220 - k * 60
  const mid = 900 - k * 70
  const wob = [18, -14, 10][k]
  return `M${HUB_X} ${BASE_Y} C ${x1} ${BASE_Y - 4}, ${mid - 160} ${y + 90 + wob}, ${mid} ${y + 30 + wob} S ${W - 200} ${y + wob}, ${W} ${y}`
}

/** 斜角光影多邊形：依太陽角度（-38°～38°）往左右傾斜 */
function lightPoly(x: number, w: number, angle: number) {
  const dx = Math.tan((angle * Math.PI) / 180) * H
  return `${x},0 ${x + w},0 ${x + w + dx},${H} ${x + dx},${H}`
}

type Props = {
  minutes: number
  hovered: ViewId | null
  onHover: (id: ViewId | null) => void
  onGo: (id: ViewId) => void
}

export function HomeHero({ minutes, hovered, onHover, onGo }: Props) {
  const reduce = useReducedMotion()
  const gid = useId()
  const t = dayProgress(minutes)
  const angle = -38 + 76 * t
  const glow = dayGlow(minutes)
  const lit = (id: ViewId) => hovered === null || hovered === id

  return (
    <div className="relative aspect-[1440/560] w-full overflow-hidden">
      {/* 天光的環境光暈：顏色跟著時刻在冷霧青與暖金琥珀之間漸變 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-[background] duration-[800ms] ease-sp"
        style={{
          background: `radial-gradient(70% 90% at ${15 + 70 * t}% 0%, ${glow.a}, transparent 70%), radial-gradient(50% 70% at ${85 - 70 * t}% 100%, ${glow.b}, transparent 70%)`,
        }}
      />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" role="img" aria-labelledby={`${gid}-t`}>
        <title id={`${gid}-t`}>汶水的水平線在左下，往右上分出武陵、雪見、觀霧三條線（示意，依各區遊客中心海拔排高低）</title>
        <defs>
          <linearGradient id={`${gid}-l`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 斜角建築光影 */}
        <motion.g
          aria-hidden="true"
          initial={false}
          animate={{ opacity: 0.55 + 0.45 * Math.sin(Math.PI * t) }}
          transition={PARK_TRANSITION}
        >
          {[180, 520, 880, 1180].map((x, i) => (
            <motion.polygon
              key={x}
              initial={false}
              animate={{ points: lightPoly(x, [120, 70, 150, 60][i], angle) }}
              transition={reduce ? { duration: 0 } : PARK_TRANSITION}
              fill={`url(#${gid}-l)`}
            />
          ))}
        </motion.g>

        {/* 髮絲刻度：海拔格線 */}
        <g aria-hidden="true" stroke="var(--color-hair)" strokeWidth="1">
          {[60, 180, 300, 420].map((y) => (
            <line key={y} x1="0" x2={W} y1={y} y2={y} strokeDasharray="2 8" />
          ))}
        </g>

        {/* 汶水：建築水平幾何直線（屋脊）＋平靜倒影 */}
        <g
          className="cursor-pointer"
          onPointerEnter={() => onHover('wenshui')}
          onPointerLeave={() => onHover(null)}
          onClick={() => onGo('wenshui')}
          opacity={lit('wenshui') ? 1 : 0.35}
          style={{ transition: 'opacity 0.8s var(--ease-sp)' }}
        >
          <path d={`M0 ${BASE_Y} H 120 L 150 ${BASE_Y - 34} H 330 L 360 ${BASE_Y} H ${HUB_X}`} fill="none" stroke="var(--color-primary)" strokeWidth={hovered === 'wenshui' ? 3 : 1.5} style={{ transition: 'stroke-width 0.8s var(--ease-sp)' }} />
          <path d={`M0 ${BASE_Y + 18} H ${HUB_X - 30}`} fill="none" stroke="var(--color-primary)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="28 10" />
          <path d={`M40 ${BASE_Y + 32} H ${HUB_X - 90}`} fill="none" stroke="var(--color-primary)" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="14 16" />
          <rect x="0" y={BASE_Y - 60} width={HUB_X} height="110" fill="transparent" />
        </g>

        {/* 三區等高線 */}
        {PARK_LINES.map((id, i) => {
          const d = parkPath(id)
          const on = hovered === id
          return (
            <g
              key={id}
              className="cursor-pointer"
              onPointerEnter={() => onHover(id)}
              onPointerLeave={() => onHover(null)}
              onClick={() => onGo(id)}
              opacity={lit(id) ? 1 : 0.3}
              style={{ transition: 'opacity 0.8s var(--ease-sp)' }}
            >
              <path d={d} fill="none" stroke="transparent" strokeWidth="26" />
              <motion.path
                d={d}
                fill="none"
                stroke={on ? PARK_BY_ID[id].tokens.primary : 'var(--color-primary)'}
                strokeWidth={on ? 3 : 1.25}
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.6, delay: 0.2 + i * 0.18, ease: [0.22, 1, 0.36, 1] }}
                style={{ transition: 'stroke 0.8s var(--ease-sp), stroke-width 0.8s var(--ease-sp)' }}
              />
              <circle cx={W - 8} cy={parkY(id)} r={on ? 5 : 3} fill="var(--color-accent)" />
            </g>
          )
        })}

        {/* 交會點 */}
        <circle cx={HUB_X} cy={BASE_Y} r="4" fill="var(--color-accent)" aria-hidden="true" />
      </svg>

      {/* 線尾標籤（HTML，字才清楚） */}
      <ul aria-hidden="true" className="pointer-events-none absolute inset-0">
        {PARK_LINES.map((id) => {
          const p = PARK_BY_ID[id]
          return (
            <li
              key={id}
              className="absolute right-3 -translate-y-full pb-2 text-right sm:right-6"
              style={{ top: `${(parkY(id) / H) * 100}%`, opacity: lit(id) ? 1 : 0.35, transition: 'opacity 0.8s var(--ease-sp)' }}
            >
              <span className="font-serif text-[13px] font-semibold tracking-heading text-ink sm:text-[15px]">{p.name}</span>
              <span className="figure ml-2 hidden text-[11px] text-ink-soft sm:inline">
                {p.elevation.landmark.name} {fmtInt.format(p.elevation.landmark.elevation)} m
              </span>
            </li>
          )
        })}
        <li
          className="absolute left-3 pt-3 sm:left-6"
          style={{ top: `${((BASE_Y + 34) / H) * 100}%`, opacity: lit('wenshui') ? 1 : 0.35, transition: 'opacity 0.8s var(--ease-sp)' }}
        >
          <span className="font-serif text-[13px] font-semibold tracking-heading text-ink sm:text-[15px]">汶水</span>
          <span className="figure ml-2 hidden text-[11px] text-ink-soft sm:inline">
            {WENSHUI.elevation === null ? WENSHUI.name : `${WENSHUI.name} ${fmtInt.format(WENSHUI.elevation.value)} m`}
          </span>
        </li>
      </ul>
    </div>
  )
}
