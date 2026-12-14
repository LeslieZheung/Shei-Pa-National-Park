import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useId, useState } from 'react'
import { sourceHost, type Park, type Trail } from '../data/sheipaData'
import { DIFFICULTY_LABEL, trailsOf, type DifficultyLevel, type TrailItem } from '../data/trailsData'
import { EASE, fmtKm } from '../motion'
import { ElevationProfile } from './ElevationProfile'
import { ElevationSparkline } from './ElevationSparkline'
import { NoteDrawer } from './NoteDrawer'
import { SectionTitle } from './SectionTitle'

/** 有逐點海拔資料（sheipaData）的步道：抽屜裡另外畫詳細剖面 */
const DETAIL: Record<string, string> = {
  'wl-taoshan-waterfall': 'taoshan-waterfall',
  'wl-xueshan-east': 'xueshan-east-peak',
  'gw-zhenshan': 'zhenshan',
  'gw-yunwu': 'yunwu',
  'xj-dongxishui': 'dongxishui',
  'xj-beikeng': 'beikeng',
}

const LEVELS: (DifficultyLevel | 'all')[] = ['all', 'easy', 'moderate', 'challenging']
const STEP = 30

function hours(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (!h) return `${m} 分鐘`
  return m ? `${h} 小時 ${m} 分` : `${h} 小時`
}

function Grade({ grade }: { grade: number | null }) {
  if (grade === null) return <span className="text-ink-soft">未列入分級表</span>
  return (
    <span className="flex items-center gap-2" aria-label={`步道分級 ${grade}／5`}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={`h-2.5 w-1 rounded-[1px] ${i < grade ? 'bg-primary' : 'bg-ink/15'}`} />
        ))}
      </span>
      <span className="figure text-ink">{grade}/5</span>
    </span>
  )
}

/** 經典步道：依難度、預估時間即時篩選；每張卡片附海拔剖面小圖 */
export function TrailSection({ park }: { park: Park }) {
  // 換園區時整組篩選條件重來
  return <TrailExplorer key={park.id} park={park} />
}

function TrailExplorer({ park }: { park: Park }) {
  const trails = trailsOf(park.id)
  const longest = Math.ceil(Math.max(...trails.map((t) => t.durationMinutes)) / STEP) * STEP
  const [level, setLevel] = useState<DifficultyLevel | 'all'>('all')
  const [maxMin, setMaxMin] = useState(longest)
  const [openId, setOpenId] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const sliderId = useId()

  const shown = trails.filter((t) => (level === 'all' || t.difficulty === level) && t.durationMinutes <= maxMin)
  const filtered = level !== 'all' || maxMin < longest
  const open = trails.find((t) => t.id === openId) ?? null
  const detail = open ? park.trails.find((t) => t.id === DETAIL[open.id]) : undefined
  const reset = () => {
    setLevel('all')
    setMaxMin(longest)
  }
  const timeText = maxMin >= longest ? '不限' : `${hours(maxMin)}以內`

  return (
    <section id="trails" aria-labelledby="trails-title" className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionTitle id="trails-title" kicker={`${park.en} · Trails · ${String(trails.length).padStart(2, '0')}`} title="經典步道">
          里程、時間、步道分級依雪霸國家公園管理處與台灣山林悠遊網；官方沒有公布的時間標「推估」。剖面小圖只表示沿途起伏。
        </SectionTitle>

        {/* 篩選器 */}
        <div className="mt-10 grid gap-5 rounded-tile bg-deep p-5 text-white sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-6">
          <fieldset className="lg:col-span-6">
            <legend className="kicker text-[10px] text-white/75">難度</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {LEVELS.map((l) => {
                const on = level === l
                return (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setLevel(l)}
                    className={`rounded-full border px-4 py-1.5 text-[13px] transition-colors duration-300 ${
                      on ? 'border-white bg-white text-deep' : 'border-white/30 text-white/85 hover:border-white/70 hover:text-white'
                    }`}
                  >
                    {l === 'all' ? '全部' : DIFFICULTY_LABEL[l]}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="lg:col-span-4">
            <label htmlFor={sliderId} className="flex items-baseline justify-between">
              <span className="kicker text-[10px] text-white/75">預估時間</span>
              <span className="figure text-[13px] text-white">{timeText}</span>
            </label>
            <input
              id={sliderId}
              type="range"
              min={STEP}
              max={longest}
              step={STEP}
              value={maxMin}
              onChange={(e) => setMaxMin(Number(e.target.value))}
              aria-valuetext={maxMin >= longest ? '不限時間' : `${hours(maxMin)}以內`}
              className="mt-3 w-full accent-white"
            />
          </div>

          <div className="flex items-center justify-between gap-3 lg:col-span-2 lg:flex-col lg:items-end">
            <p className="text-[13px] text-white/80" aria-live="polite">
              <span className="figure text-2xl text-white">{shown.length}</span> / {trails.length} 條
            </p>
            <button
              type="button"
              onClick={reset}
              disabled={!filtered}
              className="text-[13px] text-white/80 underline decoration-white/30 underline-offset-2 hover:text-white disabled:invisible"
            >
              清除條件
            </button>
          </div>
        </div>

        <motion.ul layout={!reduce} className="mt-3 grid gap-3 md:grid-cols-2 lg:mt-4 lg:grid-cols-3 lg:gap-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((t) => (
              <motion.li
                key={t.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="flex"
              >
                <TrailCard trail={t} onOpen={() => setOpenId(t.id)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {shown.length === 0 && (
          <div className="mt-3 rounded-tile border border-hair bg-surface p-8 text-center text-[14px] text-ink-soft">
            沒有符合條件的步道。
            <button type="button" onClick={reset} className="ml-2 text-primary underline underline-offset-2">
              清除條件
            </button>
          </div>
        )}
      </div>

      <NoteDrawer open={!!open} onClose={() => setOpenId(null)} kicker={`${park.en} · Trail note`} title={open?.name ?? ''}>
        {open && <TrailNote trail={open} detail={detail} />}
      </NoteDrawer>
    </section>
  )
}

function TrailCard({ trail: t, onOpen }: { trail: TrailItem; onOpen: () => void }) {
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-tile border border-hair bg-surface">
      <div className="flex items-end justify-between gap-4 bg-primary px-6 py-5 text-white">
        <div className="min-w-0">
          <p className="kicker text-[10px] leading-relaxed text-white/75">{t.enName}</p>
          <h3 className="mt-2 text-xl text-white">{t.name}</h3>
        </div>
        <p className="figure shrink-0 text-3xl font-medium">
          {fmtKm.format(t.distanceKm)}
          <span className="ml-1 text-sm text-white/70">km</span>
        </p>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-3 text-[12px] text-ink-soft">
          <span className="rounded-full bg-primary/8 px-2.5 py-0.5 text-primary">{DIFFICULTY_LABEL[t.difficulty]}</span>
          <span className="figure">{t.elevationRange}</span>
        </div>
        <ElevationSparkline data={t.elevationProfile} label={t.name} className="mt-4" />

        <dl className="mt-5 grid grid-cols-2 border-t border-hair text-[13px]">
          <div className="py-3 pr-3">
            <dt className="kicker text-[10px]">Time</dt>
            <dd className="mt-1 leading-snug text-ink">
              {hours(t.durationMinutes)}
              {t.durationBasis === 'estimated' && <span className="ml-1 text-[11px] text-ink-soft">推估</span>}
            </dd>
          </div>
          <div className="border-l border-hair py-3 pl-3">
            <dt className="kicker text-[10px]">Grade</dt>
            <dd className="mt-1.5">
              <Grade grade={t.officialGrade} />
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[14px] leading-[1.9] text-ink">{t.summary}</p>
        <ul className="mt-4 space-y-1.5 text-[13px] text-ink-soft">
          {t.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span aria-hidden="true" className="mt-[0.6em] size-1 shrink-0 rounded-full bg-primary" />
              {h}
            </li>
          ))}
        </ul>
        {t.seasons.length > 0 && (
          <p className="mt-4 flex flex-wrap gap-1.5">
            {t.seasons.map((s) => (
              <span key={s} className="rounded-full border border-hair px-2.5 py-0.5 text-[12px] text-ink-soft">
                {s}
              </span>
            ))}
          </p>
        )}

        <button type="button" onClick={onOpen} className="group/btn mt-auto flex items-center gap-2 self-start pt-6 text-[14px] text-primary">
          步道筆記
          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover/btn:translate-x-1" />
        </button>
      </div>
    </article>
  )
}

function TrailNote({ trail: t, detail }: { trail: TrailItem; detail?: Trail }) {
  return (
    <div>
      <p className="text-[13px] text-ink-soft">{t.distanceText}</p>
      <div className="mt-6">
        {detail ? <ElevationProfile trail={detail} /> : <ElevationSparkline data={t.elevationProfile} label={t.name} />}
      </div>
      {!detail && (
        <p className="mt-3 text-[12px] text-ink-soft">
          {t.profileBasis === 'anchored' ? '起訖或最高點依公布海拔，沿途起伏為示意。' : '官方沒有公布沿途海拔，曲線只表示起伏。'}
        </p>
      )}

      <dl className="mt-8 grid grid-cols-2 border-y border-hair text-[13px]">
        <div className="py-4 pr-3">
          <dt className="kicker text-[10px]">Time</dt>
          <dd className="mt-1.5 leading-snug text-ink">{t.durationText}</dd>
        </div>
        <div className="border-l border-hair py-4 pl-3">
          <dt className="kicker text-[10px]">Grade</dt>
          <dd className="mt-1.5">
            <Grade grade={t.officialGrade} />
          </dd>
        </div>
      </dl>
      {detail?.note && <p className="mt-6 text-[14px] leading-[2] text-ink-soft">{detail.note}</p>}
      <p className="mt-6 text-[14px] leading-[2] text-ink">{t.summary}</p>

      <h3 className="mt-10 text-lg">出處</h3>
      <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-soft">
        {t.sources.map((src, i) => (
          <li key={i}>
            <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/20 underline-offset-2 hover:decoration-primary">
              {sourceHost(src)}
            </a>
            {src.quote && <span>：「{src.quote}」</span>}
            {src.note && <span>（{src.note}）</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
