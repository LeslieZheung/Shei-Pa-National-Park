import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useId, useState } from 'react'
import { CIRQUE_DEBATE, CIRQUE_STAGES, type AlpineFact } from '../data/alpineData'
import { CQ_FONT, CQ_H, CQ_LABELS, CQ_LEADER, CQ_W, FAR, FOG, labelBox, layerPath, MEDIUM, ROCK, type Stage3 } from '../data/cirqueShapes'
import { sourceLabel } from '../data/sheipaData'
import { EASE } from '../motion'
import { SectionTitle } from './SectionTitle'

/* 冰斗圈谷形成三部曲（使用者 2026/12/17 規格）
   四層半透明剪影由遠到近疊加：遠方主稜 → 基岩圈谷 → 介質（冰 → 碎石 → 水域與植群）→ 前景霧。
   每一層從頂部顏色往下漸淡成透明，融進暖霧紙白；頂緣只有 1px 細線。沒有外框、格線。
   三段同一層的路徑指令完全相同（cirqueShapes.ts，測試會檢查），形變 1.0 秒、柔和緩動；減少動態效果時直接切換。 */

/** 各階段介質層的顏色（上、下兩個漸層點） */
const MEDIUM_TONE = [
  ['#9cb4c2', '#9cb4c2'], // 冰霧藍
  ['#9c9388', '#9c9388'], // 碎石褐灰
  ['#6a8a92', '#5b6e60'], // 高山冷湖青 → 圓柏綠
] as const
/** 背景光暈：冰期冷青霧光 → 消退期中性灰白 → 現今冰藍與淡金天光 */
const GLOW = [
  ['rgb(156 180 194 / 0.34)', 'rgb(176 200 210 / 0.22)'],
  ['rgb(200 196 188 / 0.28)', 'rgb(222 220 214 / 0.2)'],
  ['rgb(150 190 214 / 0.26)', 'rgb(226 200 150 / 0.24)'],
] as const

/** 每一段的兩行說明（出處在下方「原文出處」） */
const SUMMARY = [
  '低溫與積雪累積成冰河，冰體在冰斗裡旋轉、向下挖蝕，在岩壁上磨出擦痕，鑿出椅背狀的凹谷。',
  '氣候轉暖、冰河退去，留下冰磧壟；裸露的岩壁凍融風化崩成碎石，堆在谷坡與谷底。',
  '有些圈谷的岩盆積水成冰斗湖（如雪山西側的翠池）；谷底長出玉山杜鵑、玉山圓柏灌叢與草本植物。',
] as const

function Cite({ fact, onDark = false }: { fact: AlpineFact; onDark?: boolean }) {
  return (
    <a
      href={fact.source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`原文：「${fact.source.quote}」`}
      className={`inline-flex items-center gap-0.5 text-[11px] underline decoration-current/25 underline-offset-2 hover:decoration-current ${onDark ? 'text-white/65' : 'text-ink-soft'}`}
    >
      {sourceLabel(fact.source)}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
      <span className="sr-only">（另開新視窗）</span>
    </a>
  )
}

/** 一層剪影：漸層填色＋頂緣微光細線（白色 1px 微光＋同色低透明 0.75px，使用者 2026/12/17：線條太硬要淡化） */
function Layer({ id, shapes, i, top, bottom, topOpacity, stroke, t }: { id: string; shapes: Stage3; i: number; top: string; bottom: string; topOpacity: number; stroke: number; t: object }) {
  const fill = layerPath(shapes[i])
  const edge = fill.slice(0, fill.indexOf(' L'))
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <motion.stop offset="0" initial={false} animate={{ stopColor: top, transition: t }} stopOpacity={topOpacity} />
          <motion.stop offset="0.55" initial={false} animate={{ stopColor: bottom, transition: t }} stopOpacity={topOpacity * 0.35} />
          <stop offset="0.9" stopColor={bottom} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path initial={false} animate={{ d: fill, transition: t }} fill={`url(#${id})`} />
      <motion.path initial={false} animate={{ d: edge, transition: t }} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <motion.path initial={false} animate={{ d: edge, transition: t }} fill="none" stroke={top} strokeOpacity={stroke} strokeWidth="0.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ filter: 'blur(0.4px)' }} />
    </>
  )
}

export function CirqueFormationSection() {
  const reduce = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const [i, setI] = useState(0)
  const stage = CIRQUE_STAGES[i]
  const t = reduce ? { duration: 0 } : { duration: 1.0, ease: EASE }

  return (
    <section aria-labelledby="landform-title" id="landform" className="relative mx-auto max-w-7xl scroll-mt-28 px-4 pt-10 sm:px-6 lg:px-10">
      <SectionTitle kicker="Glacial cirque · 三部曲" title="冰斗圈谷形成三部曲" id="landform-title">
        雪山主峰周圍的圈谷，是臺灣少見的冰河地形。點選三個階段，看冰河怎麼鑿出圈谷、退去後又留下什麼。
      </SectionTitle>

      {/* 控制列：純文字標籤＋1.5px 滑動細線 */}
      <div role="tablist" aria-label="圈谷形成階段" className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
        {CIRQUE_STAGES.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`cq-tab-${s.id}`}
            aria-selected={k === i}
            aria-controls="cq-panel"
            onClick={() => setI(k)}
            className={`relative pb-2 text-left transition-colors duration-500 ${k === i ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            <span className="figure text-[12px]">{s.step}</span>
            <span className="ml-2 font-serif text-[15px] font-semibold tracking-heading">{s.title}</span>
            {k === i && <motion.span layoutId="cq-underline" transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE }} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-accent" />}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
        <figure className="relative lg:col-span-8">
          {/* 無邊框擴散光暈：隨階段換色溫 */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute top-[5%] left-[8%] h-3/4 w-1/2 rounded-full blur-[90px] transition-all duration-1000" style={{ background: `radial-gradient(circle, ${GLOW[i][0]}, transparent 70%)` }} />
            <div className="absolute top-[18%] right-[6%] h-2/3 w-2/5 rounded-full blur-[90px] transition-all duration-1000" style={{ background: `radial-gradient(circle, ${GLOW[i][1]}, transparent 70%)` }} />
          </div>

          <svg viewBox={`0 0 ${CQ_W} ${CQ_H}`} role="img" aria-label={`冰河地形演變概念剖面：${stage.title}`} className="h-auto w-full overflow-visible">
            <Layer id={`${uid}-far`} shapes={FAR} i={i} top="#8fa3b3" bottom="#8fa3b3" topOpacity={0.4} stroke={0.16} t={t} />
            <Layer id={`${uid}-rock`} shapes={ROCK} i={i} top="#4a5960" bottom="#4a5960" topOpacity={0.64} stroke={0.22} t={t} />
            <Layer id={`${uid}-med`} shapes={MEDIUM} i={i} top={MEDIUM_TONE[i][0]} bottom={MEDIUM_TONE[i][1]} topOpacity={0.85} stroke={0.28} t={t} />
            {/* 前景霧：由透明漸成紙白，剖面自然消融，不露硬切底邊 */}
            <defs>
              <linearGradient id={`${uid}-fog`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: 'var(--bg-base)', stopOpacity: 0 }} />
                <stop offset="0.55" style={{ stopColor: 'var(--bg-base)', stopOpacity: 0.92 }} />
                <stop offset="1" style={{ stopColor: 'var(--bg-base)', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
            <path d={layerPath(FOG[0])} fill={`url(#${uid}-fog)`} />

            {/* 微標註：小圓點＋水平短引線；手機寬度不畫，改在圖下方列出 */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.g
                key={stage.id}
                className="hidden sm:inline"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.7 } }}
                exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.2 } }}
              >
                {CQ_LABELS[i].map((l) => {
                  const b = labelBox(l)
                  const lead = l.lead ?? CQ_LEADER
                  const x2 = l.side === 'right' ? l.dot[0] + lead : l.dot[0] - lead
                  return (
                    <g key={l.text}>
                      <circle cx={l.dot[0]} cy={l.dot[1]} r="3" className="fill-ink" />
                      <path d={`M${l.dot[0]} ${l.dot[1]} H${x2}`} className="stroke-ink" strokeOpacity="0.6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <text x={b.x0} y={l.dot[1]} dominantBaseline="central" className="fill-ink" style={{ fontSize: CQ_FONT }}>
                        {l.text}
                      </text>
                    </g>
                  )
                })}
              </motion.g>
            </AnimatePresence>
          </svg>
          {/* 手機：圖內不放字，改在下方簡單列出 */}
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-ink-soft sm:hidden">
            {CQ_LABELS[i].map((l) => (
              <li key={l.text} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />
                {l.text}
              </li>
            ))}
          </ul>
          <figcaption className="mt-3 text-[11px] leading-relaxed text-ink-soft/80">冰河地形演變概念剖面示意（呈現雪山圈谷與高山水域相關地貌機制，非單一地點實測剖面；1 號圈谷的岩盆底部是碎石，沒有積水）</figcaption>
        </figure>

        {/* 右側：階段說明（宋體標題＋兩行內說明）；出處收在下方 */}
        <div id="cq-panel" role="tabpanel" aria-labelledby={`cq-tab-${stage.id}`} aria-live="polite" className="lg:col-span-4 lg:pb-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={stage.id} initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}>
              <p className="kicker text-primary">
                {stage.step} · {stage.en}
              </p>
              <h3 className="mt-3 text-[1.5rem]">{stage.title}</h3>
              <p className="mt-3 text-[14px] leading-[1.95] text-ink-soft">{SUMMARY[i]}</p>
              <details className="group mt-4 border-t border-hair pt-3">
                <summary className="cursor-pointer list-none text-[12px] text-primary">原文出處（{stage.points.length} 則）</summary>
                <ol className="mt-3 flex flex-col gap-3">
                  {stage.points.map((p) => (
                    <li key={p.text} className="text-[13px] leading-[1.85] text-ink-soft">
                      {p.text}
                      <div className="mt-0.5">
                        <Cite fact={p} />
                      </div>
                    </li>
                  ))}
                </ol>
              </details>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 學界看法：兩種說法並列 */}
      <div className="mt-10 grid gap-3 border-t border-hair pt-5 md:grid-cols-[8rem_1fr_1fr]">
        <p className="kicker text-primary">學界看法</p>
        {CIRQUE_DEBATE.map((f) => (
          <div key={f.text} className="text-[13px] leading-[1.85] text-ink-soft">
            {f.text}
            <div className="mt-0.5">
              <Cite fact={f} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
