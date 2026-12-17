import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { KM10_PCT, MAP_ASPECT, MAP_POINTS, mapPos } from '../data/parkMap'
import { PARK_BY_ID, isParkId } from '../data/sheipaData'
import { VIEW_TOKENS, type ViewId } from '../data/views'
import { WENSHUI } from '../data/wenshuiData'
import { RISE } from '../motion'
import { SectionTitle } from './SectionTitle'

function tone(id: ViewId) {
  return id === 'wenshui' ? WENSHUI.tokens.primary : id === 'alpine' || id === 'home' ? VIEW_TOKENS.alpine.primary : isParkId(id) ? PARK_BY_ID[id].tokens.primary : VIEW_TOKENS.home.primary
}

/**
 * 園區位置（使用者 2026/12/17）：五個點照官方公開的經緯度擺在同一張圖上，點了切到那一區。
 * 不載入地圖程式、沒有底圖，只畫經緯度相對位置＋10 公里比例尺；懸停跟上面的山巒、下面的卡片連動。
 */
export function ParkMap({ hovered, onHover, onGo }: { hovered: ViewId | null; onHover: (id: ViewId | null) => void; onGo: (id: ViewId) => void }) {
  const pts = MAP_POINTS.map((p) => ({ ...p, ...mapPos(p.lon, p.lat) }))
  const hub = pts.find((p) => p.id === 'wenshui')!
  return (
    <section aria-labelledby="map-title" id="map" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
      <SectionTitle kicker="Where · 01" title="園區位置" id="map-title">
        依官方公布的經緯度，把五個地方放在同一張圖上：汶水在園區西邊的苗栗大湖，往東依序是雪見、觀霧，再往東南是雪山與武陵。點選地名可以進入那一區。
      </SectionTitle>

      <motion.div {...RISE} className="relative mt-8" onPointerLeave={() => onHover(null)}>
        <div className="relative w-full" style={{ aspectRatio: `${MAP_ASPECT}` }}>
          {/* 背景：無邊框擴散光暈 */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute top-[10%] left-[20%] h-4/5 w-3/5 rounded-full blur-[90px]" style={{ background: 'radial-gradient(circle, rgb(124 158 184 / 0.18), transparent 70%)' }} />
          </div>
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            {/* 從汶水出發的細虛線（示意，不是路線） */}
            {pts
              .filter((p) => p.id !== 'wenshui')
              .map((p) => (
                <line
                  key={p.id}
                  x1={hub.x}
                  y1={hub.y}
                  x2={p.x}
                  y2={p.y}
                  stroke={tone(p.id)}
                  strokeOpacity={hovered === p.id ? 0.7 : 0.22}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                  className="transition-[stroke-opacity] duration-700"
                />
              ))}
          </svg>

          {pts.map((p) => {
            const on = hovered === p.id
            const right = p.x > 70
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onGo(p.id)}
                onPointerEnter={() => onHover(p.id)}
                onFocus={() => onHover(p.id)}
                onBlur={() => onHover(null)}
                aria-label={`進入${p.name}（${p.where}）`}
                className={`group absolute flex -translate-y-1/2 items-center gap-2 ${right ? 'flex-row-reverse -translate-x-[calc(100%-0.5rem)]' : '-translate-x-2'}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                <span className="relative flex size-4 items-center justify-center">
                  <span className={`absolute inset-0 rounded-full transition-transform duration-700 ease-sp ${on ? 'scale-[2.2]' : 'scale-100'}`} style={{ backgroundColor: tone(p.id), opacity: 0.18 }} />
                  <span className="size-2.5 rounded-full ring-2 ring-base" style={{ backgroundColor: tone(p.id) }} />
                </span>
                <span className={`rounded-[4px] bg-base/80 px-1.5 py-0.5 font-serif text-[14px] font-semibold tracking-heading whitespace-nowrap backdrop-blur-sm transition-colors duration-500 sm:text-[15px] ${on ? 'text-ink' : 'text-ink-soft group-hover:text-ink'}`}>
                  {p.name}
                </span>
              </button>
            )
          })}

          {/* 指北與比例尺 */}
          <div aria-hidden="true" className="absolute right-0 bottom-0 flex items-end gap-4 text-[11px] text-ink-soft">
            <span className="flex flex-col items-center">
              <svg viewBox="0 0 10 14" className="h-3.5 w-2.5 fill-current">
                <path d="M5 0 L10 14 L5 10 L0 14 Z" />
              </svg>
              N
            </span>
          </div>
          <div aria-hidden="true" className="absolute bottom-0 left-0 text-[11px] text-ink-soft" style={{ width: `${KM10_PCT}%` }}>
            <div className="h-1.5 border-x border-b border-ink-soft/70" />
            <span className="figure mt-1 block">10 km</span>
          </div>
        </div>
      </motion.div>

      <ul className="mt-8 grid gap-x-6 gap-y-2 text-[11px] leading-relaxed text-ink-soft sm:grid-cols-2 lg:grid-cols-3">
        {MAP_POINTS.map((p) => (
          <li key={p.id}>
            <span className="text-ink">{p.name}</span>：{p.where}
            <a href={p.source.url} target="_blank" rel="noopener noreferrer" title={`資料內容：${p.source.quote}`} className="ml-1 inline-flex items-center underline decoration-current/25 underline-offset-2 hover:decoration-current">
              {p.id === 'alpine' ? '中央氣象署測站清單' : '觀光資訊資料庫'}
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
              <span className="sr-only">（另開新視窗）</span>
            </a>
          </li>
        ))}
        <li>依經緯度標點、示意相對位置；虛線只是從汶水出發的方向，不是道路。</li>
      </ul>
    </section>
  )
}
