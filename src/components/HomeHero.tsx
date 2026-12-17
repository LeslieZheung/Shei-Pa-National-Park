import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import { PARK_BY_ID, type ParkId } from '../data/sheipaData'
import type { ViewId } from '../data/views'
import { WENSHUI } from '../data/wenshuiData'
import { H, LAYERS, LEADER, smoothLine, W, type Layer } from '../layers'
import { EASE, fmtInt } from '../motion'

/*
 * 首頁序章：四層水墨層巒（由遠到近：觀霧 → 雪見 → 武陵 → 汶水），沒有外框，直接融入頁面底色。
 * 每層山體由上往下漸淡成底色，稜線頂緣只留 1px 微光；懸停卡片或山體＝那一層浮現主題色。
 * 層次的遠近依各區代表地點的官方標高排（遊客中心；觀霧為山椒魚生態中心，不按比例）。
 */

/** 園區代表地點（去掉區名）：武陵遊客中心 → 遊客中心、觀霧山椒魚生態中心 → 山椒魚生態中心 */
function landmarkOf(id: ParkId) {
  const p = PARK_BY_ID[id]
  return { place: p.elevation.landmark.name.replace(p.name, ''), meters: p.elevation.landmark.elevation as number | null }
}

function themeOf(id: Layer['id']) {
  return id === 'wenshui' ? WENSHUI.tokens : PARK_BY_ID[id as ParkId].tokens
}

type Props = {
  hovered: ViewId | null
  onHover: (id: ViewId | null) => void
  onGo: (id: ViewId) => void
}

export function HomeHero({ hovered, onHover, onGo }: Props) {
  const reduce = useReducedMotion()
  const gid = useId().replace(/:/g, '')

  return (
    <div
      className="relative aspect-[1440/560] w-full"
      style={{
        // 左右與底部漸隱：山景沒有邊界，直接融進頁面底色
        maskImage: 'linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(to bottom, #000 78%, transparent)',
        maskComposite: 'intersect',
        WebkitMaskImage: 'linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(to bottom, #000 78%, transparent)',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-labelledby={`${gid}-t`}>
        <title id={`${gid}-t`}>四層山巒由遠到近：觀霧、雪見、武陵、汶水（依各區遊客中心標高排遠近，觀霧為山椒魚生態中心；不按比例）</title>
        <defs>
          {LAYERS.map((l) => {
            const on = hovered === l.id
            const color = on ? themeOf(l.id).primary : l.tone
            const fade = 'stop-color 0.8s var(--ease-sp), stop-opacity 0.8s var(--ease-sp)'
            return (
              <linearGradient key={l.id} id={`${gid}-${l.id}`} gradientUnits="userSpaceOnUse" x1="0" y1={Math.min(...l.ridge.map((p) => p[1]))} x2="0" y2={H}>
                <stop offset="0" style={{ stopColor: color, stopOpacity: on ? Math.min(1, l.alpha + 0.16) : l.alpha, transition: fade }} />
                <stop offset="0.5" style={{ stopColor: color, stopOpacity: (on ? 0.55 : 0.36) * l.alpha, transition: fade }} />
                <stop offset="1" style={{ stopColor: 'var(--bg-base)', stopOpacity: 1 }} />
              </linearGradient>
            )
          })}
          <filter id={`${gid}-fog`} x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>

        {LAYERS.map((l, i) => {
          const line = smoothLine(l.ridge)
          const body = `${line} L${W} ${H} L0 ${H} Z`
          const on = hovered === l.id
          return (
            <motion.g
              key={l.id}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 0.15 + i * 0.16, ease: EASE }}
              className="cursor-pointer"
              onPointerEnter={() => onHover(l.id)}
              onPointerLeave={() => onHover(null)}
              onClick={() => onGo(l.id)}
            >
              <path d={body} fill={`url(#${gid}-${l.id})`} />
              {/* 稜線頂緣 1px 微光 */}
              <path
                d={line}
                fill="none"
                stroke={on ? themeOf(l.id).accent : '#ffffff'}
                strokeOpacity={on ? 0.95 : 0.8}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                style={{ transition: 'stroke 0.8s var(--ease-sp), stroke-opacity 0.8s var(--ease-sp)' }}
              />
              {/* 每兩層之間一抹雲海 */}
              {l.fog && <ellipse cx={l.fog[0]} cy={l.fog[1]} rx="340" ry="24" fill="var(--bg-base)" opacity="0.6" filter={`url(#${gid}-fog)`} />}
            </motion.g>
          )
        })}

        {/* 汶水河階的水岸倒影（在標註右邊之外，不碰文字） */}
        <g aria-hidden="true" stroke="#ffffff" strokeWidth="1" opacity="0.65">
          <path d="M780 516 H1180" strokeDasharray="36 14" vectorEffect="non-scaling-stroke" />
          <path d="M840 533 H1120" strokeOpacity="0.6" strokeDasharray="20 18" vectorEffect="non-scaling-stroke" />
        </g>

        {/* 錨點＋水平短引線 */}
        <g aria-hidden="true">
          {LAYERS.map((l) => {
            const [x, y] = l.anchor
            const x2 = l.side === 'left' ? x - LEADER : x + LEADER
            const on = hovered === l.id
            return (
              <g key={l.id} opacity={hovered === null || on ? 1 : 0.45} style={{ transition: 'opacity 0.8s var(--ease-sp)' }}>
                <line x1={x} y1={y} x2={x2} y2={y} stroke="var(--color-ink)" strokeOpacity="0.45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <circle cx={x} cy={y} r={on ? 5 : 3.5} fill={on ? themeOf(l.id).accent : 'var(--color-ink)'} style={{ transition: 'fill 0.8s var(--ease-sp)' }} />
              </g>
            )
          })}
        </g>
      </svg>

      {/* 標註文字（HTML，字才清楚）：坐在引線末端上方，四周留白 */}
      <ul className="pointer-events-none absolute inset-0">
        {LAYERS.map((l) => {
          const [x, y] = l.anchor
          const on = hovered === l.id
          const name = l.id === 'wenshui' ? WENSHUI.short : PARK_BY_ID[l.id as ParkId].name
          // 第二行：代表地點與官方標高（汶水＝遊客中心 241 m）；手機只放名稱
          const mark = l.id === 'wenshui' ? { place: '遊客中心', meters: WENSHUI.elevation?.value ?? null } : landmarkOf(l.id as ParkId)
          const pos = l.side === 'left' ? { right: `${(1 - (x - LEADER) / W) * 100}%` } : { left: `${((x + LEADER) / W) * 100}%` }
          return (
            <li
              key={l.id}
              className={`absolute flex flex-col pb-1 whitespace-nowrap ${l.side === 'left' ? 'items-end text-right' : 'items-start'}`}
              style={{ ...pos, bottom: `${(1 - y / H) * 100}%`, opacity: hovered === null || on ? 1 : 0.5, transition: 'opacity 0.8s var(--ease-sp)' }}
            >
              {mark.meters !== null && (
                <span className="hidden text-[11px] leading-[1.4] text-ink-soft sm:block">
                  {mark.place} <span className="figure">{fmtInt.format(mark.meters)} m</span>
                </span>
              )}
              <span className="font-serif text-[12px] leading-[1.3] font-semibold tracking-heading text-ink sm:text-[15px]">{name}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
