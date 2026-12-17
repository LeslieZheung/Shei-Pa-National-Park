import { motion, useReducedMotion } from 'framer-motion'

/* 汶水園區無障礙步道示意圖（2026/12/17 使用者：原本的圖太醜，重畫）
   只畫官方寫到的三件事：內圈是葫蘆形的環湖步道、外圈是聯外道路、各出入口都有步道相連（活動頁原文）；
   湖叫「生態景觀湖」（雪霸處新聞原文）。湖的形狀、出入口的位置、樹都是示意，不是實際地圖。 */

/** 葫蘆形的生態景觀湖（左右兩個湖面、中間收窄） */
const LAKE =
  'M200 104 C186 76 160 66 134 70 C100 76 82 100 82 122 C82 150 106 172 140 172 C166 172 186 158 200 138 C214 158 236 170 262 168 C294 166 316 146 316 120 C316 94 294 72 262 72 C236 72 214 82 200 104 Z'
/** 外圈聯外道路 */
const ROAD = 'M34 120 C34 54 118 24 204 24 C300 24 368 56 368 120 C368 186 298 216 204 216 C112 216 34 186 34 120 Z'
/** 從環湖步道連到聯外道路的出入口步道（示意四處） */
const LINKS = ['M68 122 L34 120', 'M134 52 L128 30', 'M330 118 L368 120', 'M264 186 L268 213']
const GATES: readonly [number, number][] = [
  [34, 120],
  [128, 30],
  [368, 120],
  [268, 213],
]
/** 樹（裝飾） */
const TREES: readonly [number, number][] = [
  [96, 52], [306, 50], [62, 172], [338, 176], [202, 44], [208, 198], [16, 64], [388, 178],
]

export function TrailMap() {
  const reduce = useReducedMotion()
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: true, margin: '-60px' },
          transition: { duration: 1.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <figure className="mt-5">
      <svg viewBox="0 0 400 240" role="img" aria-labelledby="ws-map-title" className="w-full">
        <title id="ws-map-title">汶水園區步道示意圖：內圈是葫蘆形環湖步道，外圈是聯外道路，出入口都有步道相連</title>
        <defs>
          <linearGradient id="ws-lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0.85" />
          </linearGradient>
          <radialGradient id="ws-ground" cx="0.5" cy="0.5" r="0.6">
            <stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.07" />
            <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 園區地面 */}
        <path d={ROAD} fill="url(#ws-ground)" />

        {/* 樹 */}
        <g fill="var(--color-primary)" fillOpacity="0.28">
          {TREES.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x - 4} cy={y + 1} r="3.2" />
              <circle cx={x + 3.5} cy={y + 2} r="2.8" />
              <circle cx={x} cy={y - 3} r="3.4" />
            </g>
          ))}
        </g>

        {/* 外圈：聯外道路（路面＋中線） */}
        <path d={ROAD} fill="none" stroke="var(--color-ink)" strokeOpacity="0.09" strokeWidth="12" strokeLinejoin="round" />
        <path d={ROAD} fill="none" stroke="var(--color-ink)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="5 6" />

        {/* 出入口步道 */}
        {LINKS.map((d, i) => (
          <motion.path key={d} d={d} fill="none" stroke="var(--color-accent)" strokeWidth="2.25" strokeLinecap="round" {...draw(0.9 + i * 0.12)} />
        ))}

        {/* 湖：葫蘆形的生態景觀湖 */}
        <path d={LAKE} fill="url(#ws-lake)" />
        <g fill="none" stroke="white" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round">
          <path d="M112 112 q14 -6 28 0" />
          <path d="M124 128 q12 -5 24 0" />
          <path d="M248 108 q14 -6 28 0" />
          <path d="M262 126 q10 -4 20 0" />
        </g>

        {/* 內圈：葫蘆形環湖步道 */}
        <motion.path
          d={LAKE}
          transform="translate(200 120) scale(1.14 1.2) translate(-200 -120)"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.25"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          {...draw(0.3)}
        />

        {/* 出入口 */}
        {GATES.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="5.5" fill="var(--color-surface, white)" stroke="var(--color-accent)" strokeWidth="1.75" />
            <circle cx={x} cy={y} r="1.8" fill="var(--color-accent)" />
          </g>
        ))}

        {/* 文字 */}
        <g fontSize="10.5" textAnchor="middle" fill="var(--color-ink)" style={{ letterSpacing: '0.12em' }}>
          <text x="200" y="124" fill="white" fontWeight="600">
            生態景觀湖
          </text>
        </g>
      </svg>

      {/* 圖例 */}
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <svg aria-hidden="true" viewBox="0 0 24 8" className="h-2 w-6">
            <path d="M1 4 H23" stroke="var(--color-accent)" strokeWidth="2.25" strokeLinecap="round" />
          </svg>
          內圈：葫蘆形環湖步道
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg aria-hidden="true" viewBox="0 0 24 8" className="h-2 w-6">
            <path d="M1 4 H23" stroke="var(--color-ink)" strokeOpacity="0.15" strokeWidth="7" />
            <path d="M1 4 H23" stroke="var(--color-ink)" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
          外圈：聯外道路
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3">
            <circle cx="6" cy="6" r="4.5" fill="white" stroke="var(--color-accent)" strokeWidth="1.5" />
            <circle cx="6" cy="6" r="1.5" fill="var(--color-accent)" />
          </svg>
          出入口（以步道相連）
        </span>
      </figcaption>
      <p className="mt-2 text-[11px] text-ink-soft/80">示意圖，湖的形狀與出入口位置不是實際比例。</p>
    </figure>
  )
}
