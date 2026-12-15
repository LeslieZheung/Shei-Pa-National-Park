import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { PARKS, sourceHost, type Park } from '../data/sheipaData'
import { STATIONS, estimateTemp, type StationTemps } from '../data/stations'
import { LAPSE_SOURCE, TRANSECT_MARKS, TRANSECT_RANGE, ZONES, zoneAt } from '../data/transect'
import { EASE, fmtInt } from '../motion'
import { SectionTitle } from './SectionTitle'

const W = 900
const H = 400
const PAD = { top: 28, right: 20, bottom: 24, left: 58 }
const IW = W - PAD.left - PAD.right
const IH = H - PAD.top - PAD.bottom
const { min: LO, max: HI } = TRANSECT_RANGE

/** 海拔 → SVG y */
const yOf = (m: number) => PAD.top + (1 - (m - LO) / (HI - LO)) * IH
/**
 * 山坡：x（0～1）→ 海拔；一路單調上升（示意，不是真實地形）。
 * 三個遊憩區都在 1,700～2,100 公尺，這一段給比較寬的水平空間，地標才不會擠在一起。
 */
const KNOTS: readonly [number, number][] = [
  [0, LO],
  [0.08, 1680],
  [0.42, 2120],
  [0.6, 2600],
  [0.82, 3300],
  [1, HI],
]
const elevAt = (t: number) => {
  const x = Math.min(Math.max(t, 0), 1)
  for (let i = 1; i < KNOTS.length; i++) {
    const [t0, e0] = KNOTS[i - 1]
    const [t1, e1] = KNOTS[i]
    if (x <= t1) {
      const u = (x - t0) / (t1 - t0)
      const smooth = u * u * (3 - 2 * u) // 每一段兩端放平，接起來是平順的坡
      return e0 + (e1 - e0) * (0.35 * u + 0.65 * smooth)
    }
  }
  return HI
}
/** 反查：海拔 → x（0～1）；用二分法，坡面單調所以一定找得到 */
function tOf(m: number) {
  let a = 0
  let b = 1
  for (let i = 0; i < 30; i++) {
    const mid = (a + b) / 2
    if (elevAt(mid) < m) a = mid
    else b = mid
  }
  return (a + b) / 2
}
const xOf = (t: number) => PAD.left + t * IW

const SLOPE = (() => {
  let d = `M${PAD.left} ${PAD.top + IH}`
  for (let i = 0; i <= 120; i++) {
    const t = i / 120
    d += ` L${Math.round(xOf(t) * 10) / 10} ${Math.round(yOf(elevAt(t)) * 10) / 10}`
  }
  return `${d} L${PAD.left + IW} ${PAD.top + IH} Z`
})()

const TICKS = [1500, 2000, 2500, 3000, 3500].filter((m) => m >= LO && m <= HI)

type Props = { park: Park; temps: StationTemps | null }

/** 雪霸三境垂直海拔橫切面：滑過山坡看該海拔的推估氣溫、林相與代表物種 */
export function VerticalTransect({ park, temps }: Props) {
  const reduce = useReducedMotion()
  const sliderId = useId()
  const svgRef = useRef<SVGSVGElement>(null)
  const [elev, setElev] = useState(park.elevation.landmark.elevation)
  const t = tOf(elev)
  const zone = zoneAt(elev)
  const temp = temps ? estimateTemp(elev, temps.stations) : null
  const species = useMemo(
    () =>
      PARKS.flatMap((p) => p.species.map((s) => ({ s, p }))).filter(
        ({ s }) => s.elevation && (s.elevation.min ?? -Infinity) <= elev && elev <= (s.elevation.max ?? Infinity) && s.elevation.min !== null,
      ),
    [elev],
  )

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = svgRef.current?.getBoundingClientRect()
    if (!box) return
    const x = ((e.clientX - box.left) / box.width) * W
    const tt = Math.min(Math.max((x - PAD.left) / IW, 0), 1)
    setElev(Math.round(elevAt(tt) / 10) * 10)
  }

  return (
    <section id="transect" aria-labelledby="transect-title" className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionTitle id="transect-title" kicker="Shei-Pa · Vertical transect" title="垂直海拔橫切面">
          三個遊憩區放在同一條海拔軸上。滑過山坡（或拖曳下方滑桿）看該海拔的推估氣溫與林相；山坡形狀為示意。
        </SectionTitle>

        <div className="mt-10 grid gap-3 lg:grid-cols-12 lg:gap-4">
          <figure className="m-0 overflow-hidden rounded-tile border border-hair bg-surface p-3 lg:col-span-8">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="block h-auto w-full touch-none select-none"
              role="img"
              aria-label="雪霸三境垂直海拔示意圖：武陵、雪見、觀霧與雪山東峰、主峰的海拔位置，以及各海拔的植群帶"
              onPointerMove={onMove}
              onPointerDown={onMove}
            >
              {/* 植群帶：水平色帶 */}
              {ZONES.map((z, i) => {
                const top = yOf(Math.min(z.maxM ?? HI, HI))
                const bottom = yOf(Math.max(z.minM, LO))
                const on = zone?.id === z.id
                return (
                  <g key={z.id}>
                    <rect
                      x={PAD.left}
                      y={top}
                      width={IW}
                      height={bottom - top}
                      style={{ fill: 'var(--primary-ink)', fillOpacity: on ? 0.1 : 0.03 + i * 0.012, transition: 'fill-opacity 0.5s' }}
                    />
                    <text x={PAD.left + 10} y={top + 18} fontSize="14" className="fill-ink-soft">
                      {z.name}
                    </text>
                  </g>
                )
              })}

              {/* 海拔刻度 */}
              {TICKS.map((m) => (
                <g key={m}>
                  <line x1={PAD.left} x2={PAD.left + IW} y1={yOf(m)} y2={yOf(m)} className="stroke-hair" strokeDasharray="2 6" />
                  <text x={PAD.left - 10} y={yOf(m) + 5} textAnchor="end" fontSize="13" className="figure fill-ink-soft">
                    {fmtInt.format(m)}
                  </text>
                </g>
              ))}

              {/* 山坡 */}
              <path d={SLOPE} style={{ fill: 'var(--color-deep)', fillOpacity: 0.9 }} />

              {/* 地標 */}
              {TRANSECT_MARKS.map((mk) => {
                const tx = xOf(tOf(mk.elevation))
                const ty = yOf(mk.elevation)
                const current = mk.park === park.id
                return (
                  <g key={mk.name}>
                    <circle cx={tx} cy={ty} r={current ? 6 : 4} style={{ fill: mk.park ? 'var(--color-accent)' : '#fff' }} stroke="#fff" strokeWidth="1.5" />
                    <text x={tx} y={ty - 14} textAnchor={tx > W - 90 ? 'end' : 'middle'} fontSize="15" className={current ? 'fill-ink' : 'fill-ink-soft'} fontWeight={current ? 600 : 400}>
                      {mk.label}
                    </text>
                  </g>
                )
              })}

              {/* 游標 */}
              <motion.g initial={false} animate={{ x: xOf(t), y: yOf(elev) }} transition={reduce ? { duration: 0 } : { duration: 0.25, ease: EASE }}>
                <line x1={0} x2={0} y1={0} y2={H} style={{ stroke: 'var(--primary-ink)' }} strokeOpacity="0.5" strokeDasharray="3 4" />
                <circle r="7" style={{ fill: 'var(--bg-base)', stroke: 'var(--primary-ink)' }} strokeWidth="2.5" />
              </motion.g>
              <line x1={PAD.left - 4} x2={PAD.left} y1={yOf(elev)} y2={yOf(elev)} style={{ stroke: 'var(--primary-ink)' }} strokeWidth="2" />
            </svg>

            <div className="px-2 pt-3">
              <label htmlFor={sliderId} className="sr-only">
                海拔
              </label>
              <input
                id={sliderId}
                type="range"
                min={LO}
                max={HI}
                step={10}
                value={elev}
                onChange={(e) => setElev(Number(e.target.value))}
                aria-valuetext={`海拔 ${fmtInt.format(elev)} 公尺`}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>
          </figure>

          {/* 讀數面板 */}
          <div className="flex flex-col rounded-tile bg-deep p-6 text-white lg:col-span-4" aria-live="polite">
            <p className="kicker text-white/75">Elevation</p>
            <p className="figure mt-2 text-5xl font-medium">
              {fmtInt.format(elev)}
              <span className="ml-1 text-lg text-white/70">m</span>
            </p>

            <dl className="mt-6 space-y-5 text-[14px]">
              <div>
                <dt className="kicker text-[10px] text-white/70">Temperature · 推估</dt>
                <dd className="mt-1.5">
                  {temp ? (
                    <>
                      <span className="figure text-2xl">{temp.tempC.toFixed(1)}°C</span>
                      <span className="mt-1 block text-[12px] leading-relaxed text-white/70">
                        依中央氣象署{temp.from.name}測站（{fmtInt.format(temp.from.elevation)} m）即時氣溫，每 100 公尺 {`${LAPSE_SOURCE.rate}`}°C 換算
                      </span>
                    </>
                  ) : (
                    <span className="text-[13px] leading-relaxed text-white/70">即時氣溫尚未取得（中央氣象署測站資料每小時更新）。</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="kicker text-[10px] text-white/70">Vegetation</dt>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.dd key={zone?.id ?? 'none'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-1.5">
                    {zone ? (
                      <>
                        <span className="font-serif text-lg">{zone.name}</span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-white/75">{zone.plants}</span>
                      </>
                    ) : (
                      <span className="text-white/70">—</span>
                    )}
                  </motion.dd>
                </AnimatePresence>
              </div>
              {species.length > 0 && (
                <div>
                  <dt className="kicker text-[10px] text-white/70">
                    Species<span className="figure ml-1.5">{species.length}</span>
                  </dt>
                  {/* 依園區分行（同一種在兩區各列一次），不再每個名字後面都括園區 */}
                  {PARKS.map((p) => {
                    const names = species.filter((x) => x.p.id === p.id).map((x) => x.s.name)
                    return names.length ? (
                      <dd key={p.id} className="mt-1.5 grid grid-cols-[2.5rem_1fr] text-[13px] leading-relaxed text-white/85">
                        <span className="text-white/55">{p.name}</span>
                        <span>{names.join('、')}</span>
                      </dd>
                    ) : null
                  })}
                </div>
              )}
            </dl>

            <p className="mt-auto pt-6 text-[11px] leading-relaxed text-white/60">
              測站：{STATIONS.map((s) => s.name).join('、')}
              {temps && `（資料時間 ${new Date(temps.fetchedAt).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false })}）`}
              。植群帶依
              {[...new Set(ZONES.map((z) => sourceHost(z.source)))].join('、')}。
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
