import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { useIsMobile } from '../useIsMobile'
import { ALPINE, ALPINE_CARE, ALPINE_STATIONS, CIRQUES, CLIMATE, HUT_SOURCE_URL, HUTS, PENDING_MOSS, ROUTES, routeSource, type AlpineFact, type Hut } from '../data/alpineData'
import { sourceLabel, type Source, type Species } from '../data/sheipaData'
import { ALPINE_AREA, type SpeciesArea } from '../data/speciesIndex'
import { ALPINE_PLANT_KINDS, ALPINE_SPECIES, alpinePageOf } from '../data/alpineSpecies'
import { ALPINE_PAGES, type AlpinePage } from '../data/routes'
import { PeaksPage, ResearchSection, SafetySection, SurveySection, ZoneSection } from './AlpinePages'
import { CWA_OPEN_DATA, freshStation, type StationTemps } from '../data/stations'
import type { ViewId } from '../data/views'
import { EASE, fmtInt, RISE } from '../motion'
import { CirqueFormationSection } from './CirqueFormationSection'
import { Expand } from './Expand'
import { MoreSpecies } from './MoreSpecies'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'
import { SpeciesSection } from './SpeciesSection'

function Cite({ source, className = '' }: { source: Source; className?: string }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={source.quote ? `原文：「${source.quote}」` : undefined}
      className={`inline-flex items-center gap-0.5 text-[11px] underline decoration-current/25 underline-offset-2 hover:decoration-current ${className}`}
    >
      {sourceLabel(source)}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
      <span className="sr-only">（另開新視窗）</span>
    </a>
  )
}

/**
 * 高海拔區（使用者 2026/12/17：高山切成很多分頁）：網址 #/alpine/<分頁>，分頁清單在 routes.ts。
 * 總覽＝主視覺＋各分頁入口；其他分頁各自一個主題，最下面有上一頁／下一頁。每一句都有出處。
 */
export function AlpineView({ page, onPage, temps, onGo }: { page: AlpinePage; onPage: (p: AlpinePage) => void; temps: StationTemps | null; onGo: (id: ViewId) => void }) {
  return (
    <>
      {page === 'overview' && (
        <>
          <AlpineHero />
          <PageCards onPage={onPage} />
        </>
      )}
      {page !== 'overview' && <PageHead page={page} />}
      {page === 'weather' && <WeatherSection temps={temps} />}
      {page === 'landform' && (
        <>
          <CirqueFormationSection />
          <CirqueCards />
        </>
      )}
      {page === 'peaks' && <PeaksPage />}
      {page === 'huts' && (
        <>
          <HutSection />
          <SafetySection />
        </>
      )}
      {page === 'plants' && (
        <>
          <ZoneSection />
          <SpeciesSection park={PLANT_AREA} onPark={onGo} />
          <MoreSpecies area="alpine" kinds={ALPINE_PLANT_KINDS} />
          <PendingMoss />
        </>
      )}
      {page === 'animals' && (
        <>
          <SpeciesSection park={ANIMAL_AREA} onPark={onGo} />
          <MoreSpecies area="alpine" kinds={ANIMAL_KINDS} />
          <SurveySection />
        </>
      )}
      {page === 'care' && (
        <>
          <ResearchSection />
          <CareSection />
        </>
      )}
      <Pager page={page} onPage={onPage} />
    </>
  )
}

const PLANT_AREA: SpeciesArea = { ...ALPINE_AREA, name: '高山植物', species: ALPINE_SPECIES.filter((s) => alpinePageOf(s) === 'plants') }
const ANIMAL_AREA: SpeciesArea = { ...ALPINE_AREA, name: '高山動物', species: ALPINE_SPECIES.filter((s) => alpinePageOf(s) === 'animals') }
const ANIMAL_KINDS: readonly Species['kind'][] = ['魚類', '鳥類', '兩生類', '爬行類', '昆蟲', '哺乳類']

/* ---------- 分頁標題、各分頁入口、上一頁／下一頁 ---------- */

function PageHead({ page }: { page: AlpinePage }) {
  const k = ALPINE_PAGES.findIndex((p) => p.id === page)
  const p = ALPINE_PAGES[k]
  return (
    <section aria-labelledby="al-page-title" className="relative mx-auto max-w-7xl px-4 pt-10 pb-2 sm:px-6 lg:px-10 lg:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-10 -z-10 h-64">
        <div className="absolute top-0 left-[10%] h-full w-1/2 rounded-full blur-[90px]" style={{ background: 'radial-gradient(circle, rgb(124 158 184 / 0.18), transparent 70%)' }} />
      </div>
      <p className="kicker text-primary">
        高海拔區 · <span className="figure">{String(k).padStart(2, '0')}</span> · {p.en}
      </p>
      <h1 id="al-page-title" className="mt-3 text-[2.25rem] leading-[1.2] sm:text-[2.75rem]">
        {p.name}
      </h1>
      <p className="mt-3 max-w-2xl text-[14px] leading-[1.95] text-ink-soft">{PAGE_BLURB[page]}</p>
    </section>
  )
}

function PageCards({ onPage }: { onPage: (p: AlpinePage) => void }) {
  return (
    <section aria-labelledby="al-pages-title" className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-10">
      <SectionTitle kicker="Explore · 高海拔區" title="從這裡開始" id="al-pages-title">
        高海拔區分成七個主題，點選進入。
      </SectionTitle>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ALPINE_PAGES.filter((p) => p.id !== 'overview').map((p, k) => (
          <motion.li {...RISE} key={p.id}>
            <a
              href={`#/alpine/${p.id}`}
              onClick={(e) => {
                e.preventDefault()
                onPage(p.id)
              }}
              className="group flex h-full flex-col rounded-tile border border-hair bg-surface p-5 transition-colors duration-700 ease-sp hover:border-accent"
            >
              <span className="figure text-[12px] text-accent">{String(k + 1).padStart(2, '0')}</span>
              <span className="mt-2 font-serif text-[1.2rem] font-semibold tracking-heading text-ink">{p.name}</span>
              <span className="mt-1 text-[11px] text-ink-soft">{p.en}</span>
              <span className="mt-3 text-[13px] leading-[1.85] text-ink-soft">{PAGE_BLURB[p.id]}</span>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] text-primary">
                進入
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
              </span>
            </a>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

function Pager({ page, onPage }: { page: AlpinePage; onPage: (p: AlpinePage) => void }) {
  const k = ALPINE_PAGES.findIndex((p) => p.id === page)
  const prev = ALPINE_PAGES[k - 1]
  const next = ALPINE_PAGES[k + 1]
  const link = (p: (typeof ALPINE_PAGES)[number], dir: 'prev' | 'next') => (
    <a
      href={p.id === 'overview' ? '#/alpine' : `#/alpine/${p.id}`}
      onClick={(e) => {
        e.preventDefault()
        onPage(p.id)
      }}
      className={`group flex flex-col gap-1 py-5 ${dir === 'next' ? 'items-end text-right' : ''}`}
    >
      <span className="kicker text-ink-soft">{dir === 'prev' ? '上一頁' : '下一頁'}</span>
      <span className="inline-flex items-center gap-2 font-serif text-[1.15rem] font-semibold tracking-heading text-ink">
        {dir === 'prev' && <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:-translate-x-1" />}
        {p.name}
        {dir === 'next' && <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />}
      </span>
    </a>
  )
  return (
    <nav aria-label="高海拔區上一頁、下一頁" className="mx-auto mt-16 mb-20 grid max-w-7xl grid-cols-2 border-t border-hair px-4 sm:px-6 lg:px-10">
      <div>{prev && link(prev, 'prev')}</div>
      <div>{next && link(next, 'next')}</div>
    </nav>
  )
}

const PAGE_BLURB: Record<AlpinePage, string> = {
  overview: '雪山主峰、圈谷與翠池一帶的高山世界。',
  weather: '氣象署高山測站的即時觀測，以及雪霸處圈谷氣象站十多年的氣候紀錄。',
  landform: '冰河怎麼在雪山鑿出圈谷，退去後又留下什麼。',
  peaks: '雪霸國家公園的主要山峰：標高、所在路線與特徵。',
  huts: '主要登山路線、山屋床位與入園、登山安全須知。',
  plants: '從冷杉林到高山草原，依海拔分帶的高山植物。',
  animals: '在三千公尺上下生活的哺乳類、鳥類與兩棲類，以及調查成果。',
  care: '氣候變遷、遊客衝擊與雪霸處在高山的長期監測。',
}

/* ---------- 主視覺：雪山主峰＋白色細線稜線與海拔刻度 ---------- */

function AlpineHero() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="al-title" className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-8 lg:pb-14">
      <div className="grid gap-3 xl:grid-cols-12 xl:grid-rows-[auto_1fr] xl:gap-4">
        <div className="relative min-h-[26rem] overflow-hidden rounded-tile sm:min-h-[32rem] xl:col-span-8 xl:row-span-2 xl:min-h-[50rem]">
          <Photo id="alpine-summit-snow" eager className="absolute inset-0" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-deep/85 via-deep/35 via-40% to-transparent" />
          {/* 稜線細線＋海拔刻度（裝飾） */}
          <svg aria-hidden="true" viewBox="0 0 800 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-40 h-24 w-full text-white sm:bottom-48">
            <motion.path
              d="M-20 130 L80 110 L170 120 L260 70 L330 40 L380 18 L430 46 L520 58 L600 96 L700 86 L820 120"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.6, ease: EASE }}
            />
          </svg>
          <div aria-hidden="true" className="absolute top-6 right-6 bottom-40 hidden flex-col justify-between text-right text-white sm:flex">
            {[3886, 3500, 3000].map((m) => (
              <span key={m} className={`figure flex items-center justify-end gap-2 text-[11px] ${m >= 3000 ? 'text-accent' : 'text-white/70'}`}>
                {fmtInt.format(m)} m<span className="h-px w-4 bg-current" />
              </span>
            ))}
          </div>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
            <p className="kicker text-white/85">{ALPINE.en}</p>
            <h1 id="al-title" className="mt-4 text-[3rem] leading-[1.15] text-white sm:text-[4.25rem]">
              高海拔區
            </h1>
            <p className="mt-2 font-serif text-lg font-semibold tracking-heading text-white/85">{ALPINE.name}</p>
          </motion.div>
        </div>

        <div className="rounded-tile bg-deep p-6 text-white xl:col-span-4">
          <p className="kicker text-white/75">Cirque · 臺灣最深的冰斗</p>
          <p className="mt-4 text-[15px] leading-[1.95] text-white/90">{ALPINE.intro.text}</p>
          <Cite source={ALPINE.intro.source} className="mt-3 text-white/70" />
        </div>
        <div className="flex flex-col rounded-tile border border-hair bg-surface p-6 xl:col-span-4">
          <p className="kicker text-primary">Summit · 雪山主峰</p>
          <p className="mt-3">
            <span className="figure text-[2.5rem] font-medium text-ink">{fmtInt.format(ALPINE.summit.value)}</span>
            <span className="ml-1 text-sm text-ink-soft">公尺</span>
          </p>
          <Cite source={ALPINE.summit.source} className="mt-1 text-ink-soft" />
          <p className="mt-4 text-[14px] leading-[1.95] text-ink-soft">{ALPINE.protect.text}</p>
          <Cite source={ALPINE.protect.source} className="mt-2 text-ink-soft" />
        </div>
      </div>
      <PhotoCredit id="alpine-summit-snow" className="mt-3" />
    </section>
  )
}

/* ---------- 高山天氣：三個自動氣象站即時＋圈谷氣象站的氣候紀錄 ---------- */

function obsLabel(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function WeatherSection({ temps }: { temps: StationTemps | null }) {
  return (
    <section aria-labelledby="weather-title" id="weather" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-10 sm:px-6 lg:px-10">
      <SectionTitle kicker="Live stations" title="即時觀測" id="weather-title">
        中央氣象署在雪山與桃山的三個自動氣象站，每小時更新一次。高山天氣變化快，出發前請再看氣象署的登山預報。
      </SectionTitle>
      <ul className="mt-8 grid gap-3 md:grid-cols-3">
        {ALPINE_STATIONS.map((st) => {
          const fresh = freshStation(st.id, temps)
          return (
            <motion.li {...RISE} key={st.id} className="flex flex-col rounded-tile border border-hair bg-surface p-5">
              <p className="kicker text-primary">
                {st.name} · <span className="figure">{fmtInt.format(st.elevation)}</span> m
              </p>
              <p className="mt-0.5 text-[12px] text-ink-soft">{st.where}</p>
              {fresh ? (
                <>
                  <p className="mt-3">
                    <span className="figure text-[2.25rem] font-medium text-ink">{fresh.tempC.toFixed(1)}</span>
                    <span className="ml-1 text-sm text-ink-soft">°C</span>
                  </p>
                  <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[12px] text-ink-soft">
                    {fresh.windMs !== undefined && (
                      <>
                        <dt>平均風速</dt>
                        <dd className="figure text-right text-ink">{fresh.windMs} m/s</dd>
                      </>
                    )}
                    {fresh.gustMs !== undefined && (
                      <>
                        <dt>最大陣風</dt>
                        <dd className="figure text-right text-ink">{fresh.gustMs} m/s</dd>
                      </>
                    )}
                    {fresh.rh !== undefined && (
                      <>
                        <dt>相對濕度</dt>
                        <dd className="figure text-right text-ink">{fresh.rh}%</dd>
                      </>
                    )}
                    {fresh.rainMm !== undefined && (
                      <>
                        <dt>今日雨量</dt>
                        <dd className="figure text-right text-ink">{fresh.rainMm} mm</dd>
                      </>
                    )}
                  </dl>
                  <p className="mt-auto pt-3 text-[11px] text-ink-soft">觀測時間 {obsLabel(fresh.obsTime)}（中央氣象署）</p>
                </>
              ) : (
                <p className="mt-3 text-[13px] leading-[1.85] text-ink-soft">目前沒有這個測站的即時資料（測站缺測或資料還沒更新）。</p>
              )}
            </motion.li>
          )
        })}
      </ul>
      <p className="mt-3 text-[11px] text-ink-soft">
        資料：
        <a href={CWA_OPEN_DATA} target="_blank" rel="noopener noreferrer" className="underline decoration-current/25 underline-offset-2 hover:decoration-current">
          中央氣象署開放資料平臺
        </a>
        自動氣象站觀測；測站位置與海拔照氣象署測站清單。
      </p>

      {/* 氣候紀錄：雪霸處委託臺大設的圈谷氣象站（2009 年起） */}
      <h3 className="mt-12 text-[1.15rem]">
        圈谷氣象站的紀錄
        <span className="ml-2 align-middle text-[12px] font-normal tracking-normal text-ink-soft">雪霸處 2009 年在圈谷、黑森林、三六九、哭坡頂設站觀測</span>
      </h3>
      <dl className="mt-4 grid border-y border-hair sm:grid-cols-2 lg:grid-cols-4">
        {CLIMATE.map((c, k) => (
          <motion.div {...RISE} key={c.label} className={`py-6 sm:px-6 ${k > 0 ? 'border-t border-hair sm:border-t-0 sm:border-l' : 'sm:pl-0'} ${k === 2 ? 'sm:border-l-0 lg:border-l' : ''}`}>
            <dt className="kicker text-primary">{c.label}</dt>
            <dd className="mt-2">
              <span className="figure text-[2rem] font-medium text-ink">{c.value}</span>
              <span className="ml-1 text-sm text-ink-soft">{c.unit}</span>
              <p className="mt-2 text-[13px] leading-[1.85] text-ink-soft">{c.fact.text}</p>
              <Cite source={c.fact.source} className="mt-2 text-ink-soft" />
            </dd>
          </motion.div>
        ))}
      </dl>
    </section>
  )
}

/* ---------- 代表圈谷 ---------- */

function CirqueCards() {
  return (
    <section aria-labelledby="cirques-title" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-10 lg:pt-20">
      <h3 id="cirques-title" className="text-[1.35rem]">
        代表性的圈谷與高山湖泊
      </h3>
      <ul className="mt-6 grid gap-3 md:grid-cols-3">
        {CIRQUES.map((c) => (
          <motion.li {...RISE} key={c.id} className="flex flex-col overflow-hidden rounded-tile border border-hair bg-surface">
            {c.photo && <Photo id={c.photo} zoomOnHover className="aspect-[4/3]" />}
            <div className="flex flex-1 flex-col p-5">
              <p className="kicker text-primary">{c.figure}</p>
              <p className="mt-2 font-serif text-[1.2rem] font-semibold tracking-heading">{c.name}</p>
              <p className="mt-2 text-[13px] leading-[1.85] text-ink-soft">{c.text}</p>
              <div className="mt-auto pt-3">
                <Cite source={c.source} className="text-ink-soft" />
              </div>
              {c.photo && <PhotoCredit id={c.photo} className="mt-2" />}
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- 高山與山屋：路線、山名標高、山屋床位，加一張示意位置圖 ---------- */

/** 經緯度範圍（山屋、氣象站都在裡面）；經度乘 cos(緯度) 校正東西寬度 */
const BOX = { lon0: 121.18, lon1: 121.33, lat0: 24.31, lat1: 24.49 }
const MAP_W = 600
const MAP_H = Math.round((MAP_W * (BOX.lat1 - BOX.lat0)) / ((BOX.lon1 - BOX.lon0) * Math.cos((24.4 * Math.PI) / 180)))
const px = (lon: number, lat: number) => [((lon - BOX.lon0) / (BOX.lon1 - BOX.lon0)) * MAP_W, ((BOX.lat1 - lat) / (BOX.lat1 - BOX.lat0)) * MAP_H] as const

/** 山屋圖卡（使用者 2026/12/17：點地圖上的山屋，浮出白色圖卡；手機從下方滑上來） */
function HutCard({ h, onClose, style, sheet }: { h: Hut; onClose: () => void; style?: CSSProperties; sheet: boolean }) {
  const routes = ROUTES.filter((r) => r.huts.includes(h.name)).map((r) => r.name)
  const body = (
    <>
      <button type="button" onClick={onClose} aria-label="關閉山屋圖卡" className="absolute top-2.5 right-2.5 z-10 flex size-8 items-center justify-center rounded-full border border-hair bg-surface/90 text-ink">
        <X aria-hidden="true" strokeWidth={1.5} className="size-4" />
      </button>
      {h.photo && <Photo id={h.photo} className={sheet ? 'aspect-[16/9]' : 'aspect-[4/3]'} />}
      <div className="p-4 sm:p-5">
        {routes.length > 0 && <p className="pr-8 text-[11px] tracking-[0.18em] text-primary uppercase">Hut・{routes.join('、')}</p>}
        <h3 id="hut-card-title" className="mt-1.5 pr-8 font-serif text-[1.2rem] font-semibold tracking-heading">
          {h.name}
        </h3>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
          <dt className="text-ink-soft">海拔</dt>
          <dd className="figure text-right">{fmtInt.format(h.elevation)} m</dd>
          <dt className="text-ink-soft">床位</dt>
          <dd className="figure text-right">{h.beds} 床</dd>
          <dt className="text-ink-soft">{h.built ? h.built.label : '興建年份'}</dt>
          <dd className={`text-right ${h.built ? 'figure' : 'text-ink-soft'}`}>{h.built ? `${h.built.year} 年` : '待查證'}</dd>
        </dl>
        {h.built && <p className="mt-2 text-[12px] leading-[1.8] text-ink-soft">{h.built.text}</p>}
        {h.notice && <p className="mt-2 text-[12px] leading-[1.8] text-ink-soft">{h.notice}</p>}
        <div className="mt-3 flex flex-col gap-1">
          <Cite source={{ url: HUT_SOURCE_URL, quote: h.quote }} className="text-ink-soft" />
          {h.built && <Cite source={h.built.source} className="text-ink-soft" />}
          {h.photo && <PhotoCredit id={h.photo} />}
        </div>
      </div>
    </>
  )
  if (sheet) {
    return (
      <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="hut-card-title">
        <button type="button" aria-label="關閉" tabIndex={-1} className="absolute inset-0 bg-ink/25" onClick={onClose} />
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-hair bg-base bg-[linear-gradient(var(--bg-surface),var(--bg-surface))]"
        >
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-ink/15" aria-hidden="true" />
          <div className="relative">{body}</div>
        </motion.div>
      </div>
    )
  }
  return (
    <motion.div
      role="dialog"
      aria-labelledby="hut-card-title"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      style={style}
      className="absolute z-20 w-72 overflow-hidden rounded-tile border border-hair bg-base bg-[linear-gradient(var(--bg-surface),var(--bg-surface))] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.25)]"
      onClick={(e) => e.stopPropagation()}
    >
      {body}
    </motion.div>
  )
}

function HutMap({ sel, setSel }: { sel: string | null; setSel: (n: string | null) => void }) {
  const mobile = useIsMobile()
  const hut = HUTS.find((h) => h.name === sel) ?? null
  useEffect(() => {
    if (!sel) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSel(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [sel, setSel])
  let cardStyle: CSSProperties | undefined
  if (hut) {
    const [x, y] = px(hut.lon, hut.lat)
    const fx = (x / MAP_W) * 100
    const fy = (y / MAP_H) * 100
    // 點在左半邊＝圖卡放右邊，右半邊＝放左邊；上下以點為中心、不超出地圖
    cardStyle = fx < 55 ? { left: `calc(${fx}% + 18px)` } : { right: `calc(${100 - fx}% + 18px)` }
    cardStyle.top = `clamp(0px, calc(${fy}% - 9rem), calc(100% - 26rem))`
  }
  return (
    <figure className="relative" onClick={() => setSel(null)}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label="雪霸高山山屋與高山氣象站的相對位置示意圖（依經緯度）" className="h-auto w-full">
        <defs>
          <radialGradient id="hut-glow" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="var(--color-primary)" stopOpacity="0.08" />
            <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={MAP_W} height={MAP_H} fill="url(#hut-glow)" />
        {/* 指北 */}
        <g transform={`translate(${MAP_W - 24} 26)`} className="fill-ink-soft">
          <path d="M0 -14 L5 4 L0 0 L-5 4 Z" />
          <text y="18" textAnchor="middle" className="text-[11px]">
            N
          </text>
        </g>
        {ALPINE_STATIONS.map((s) => {
          const [x, y] = px(s.lon, s.lat)
          return <rect key={s.id} x={x - 4} y={y - 4} width="8" height="8" transform={`rotate(45 ${x} ${y})`} fill="var(--color-accent)" />
        })}
        {HUTS.map((h) => {
          const [x, y] = px(h.lon, h.lat)
          const r = 3 + Math.sqrt(h.beds) * 0.6
          return (
            <g
              key={h.name}
              role="button"
              tabIndex={0}
              aria-label={`${h.name}，看照片、海拔與床位`}
              aria-pressed={sel === h.name}
              className="cursor-pointer outline-none [&:focus-visible_circle]:stroke-[2.5]"
              onClick={(e) => {
                e.stopPropagation()
                setSel(sel === h.name ? null : h.name)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setSel(sel === h.name ? null : h.name)
                }
              }}
            >
              <circle cx={x} cy={y} r={Math.max(r + 8, 16)} fill="transparent" />
              {sel === h.name && <circle cx={x} cy={y} r={r + 6} fill="var(--color-accent)" fillOpacity="0.25" />}
              <circle cx={x} cy={y} r={r} fill={sel === h.name ? 'var(--color-accent)' : 'var(--color-primary)'} fillOpacity={h.notice ? 0.25 : 0.7} stroke={sel === h.name ? 'var(--color-accent)' : 'var(--color-primary)'} strokeWidth="1" />
              <text x={x + r + 5} y={y} dominantBaseline="central" className="fill-ink text-[12px]" style={{ paintOrder: 'stroke', stroke: 'var(--bg-base)', strokeWidth: 3 }}>
                {h.name.replace(/山屋|山莊/, '')}
              </text>
            </g>
          )
        })}
      </svg>
      {hut && <HutCard key={hut.name} h={hut} sheet={mobile} style={cardStyle} onClose={() => setSel(null)} />}
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full bg-primary/70" />
          山屋（圓越大床位越多；淡色＝目前停止申請或整修中）
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-2 rotate-45 bg-accent" />
          高山氣象站
        </span>
        <span>依官方公布的經緯度標點，示意相對位置，不含地形。點山屋可看照片、海拔、床位。</span>
      </figcaption>
    </figure>
  )
}

function HutRow({ h, on, onPick }: { h: Hut; on: boolean; onPick: () => void }) {
  return (
    <tr className="border-t border-hair align-top">
      <th scope="row" className="py-2.5 pr-3 text-left font-serif font-semibold tracking-heading">
        <button
          type="button"
          aria-pressed={on}
          onClick={(e) => {
            e.stopPropagation()
            onPick()
          }}
          className={`inline-flex items-center gap-1.5 text-left underline decoration-current/20 underline-offset-4 transition-colors duration-300 hover:text-primary hover:decoration-current ${on ? 'text-accent' : ''}`}
        >
          {h.name}
        </button>
        {h.notice && <p className="mt-0.5 font-sans text-[11px] font-normal tracking-normal text-ink-soft">{h.notice}</p>}
      </th>
      <td className="figure py-2.5 pr-3 text-right">{fmtInt.format(h.elevation)}</td>
      <td className="figure py-2.5 text-right text-ink">{h.beds}</td>
    </tr>
  )
}

function HutSection() {
  const huts = [...HUTS].sort((a, b) => b.elevation - a.elevation)
  const [sel, setSel] = useState<string | null>(null)
  return (
    <section aria-labelledby="huts-title" id="huts" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-10 sm:px-6 lg:px-10">
      <SectionTitle kicker="Routes & huts" title="路線與山屋床位" id="huts-title">
        山名與標高照雪霸處各登山路線頁；山屋的床位、海拔照國家公園署「臺灣登山申請一站式服務網」。床位是固定的容量，不是即時剩餘名額。
      </SectionTitle>

      <Expand
        items={ROUTES}
        show={3}
        unit="條路線"
        className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        render={(r) => (
          <motion.li {...RISE} key={r.slug} className="flex flex-col rounded-tile border border-hair bg-surface p-5">
            <p className="mt-2 font-serif text-[1.15rem] font-semibold tracking-heading">{r.name}</p>
            <ul className="mt-3 flex flex-col gap-1.5">
              {r.peaks.map((p) => (
                <li key={p.name} className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span>{p.name}</span>
                  <span className="figure text-ink-soft">{fmtInt.format(p.elevation)} m</span>
                </li>
              ))}
            </ul>
            {r.huts.length > 0 && <p className="mt-3 text-[12px] leading-[1.8] text-ink-soft">沿線山屋（依位置推定）：{r.huts.join('、')}</p>}
            <div className="mt-auto pt-3">
              <Cite source={routeSource(r, r.peaks[0].quote)} className="text-ink-soft" />
            </div>
          </motion.li>
        )}
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <HutMap sel={sel} setSel={setSel} />
        </div>
        <div className="lg:col-span-5">
          <table className="w-full text-[13px]">
            <caption className="mb-2 text-left text-[12px] text-ink-soft">依海拔由高到低；點山屋名稱看照片與資料</caption>
            <thead>
              <tr className="text-[11px] text-ink-soft">
                <th scope="col" className="pb-2 text-left font-normal">山屋</th>
                <th scope="col" className="pb-2 text-right font-normal">海拔（m）</th>
                <th scope="col" className="pb-2 text-right font-normal">床位</th>
              </tr>
            </thead>
            <Expand as="tbody" items={huts} show={6} unit="座山屋" render={(h) => <HutRow key={h.name} h={h} on={sel === h.name} onPick={() => setSel(sel === h.name ? null : h.name)} />} />
          </table>
          <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
            出處：
            <a href={HUT_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-current/25 underline-offset-2 hover:decoration-current">
              臺灣登山申請一站式服務網〈雪霸宿營地查詢〉
            </a>
            （2026/12/17 讀取，平日與假日床位相同）。申請入園與實際可住名額，以該網站為準。
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {(['alpine-daba', 'alpine-taoshan-hut'] as const).map((id) => (
          <figure key={id}>
            <Photo id={id} zoomOnHover className="aspect-[16/10] rounded-tile" />
            <PhotoCredit id={id} className="mt-2" />
          </figure>
        ))}
      </div>
    </section>
  )
}

/* ---------- 待查證：雪霸棉苔 ---------- */

function PendingMoss() {
  return (
    <section aria-label="待查證" className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-baseline gap-3 rounded-tile border border-dashed border-accent/70 p-5">
        <span className="rounded-[4px] border border-dashed border-accent px-2 py-0.5 text-[12px] font-semibold text-accent">待查證</span>
        <span className="font-serif text-[1.05rem] font-semibold tracking-heading">{PENDING_MOSS.name}</span>
        <span className="text-[13px] text-ink-soft">{PENDING_MOSS.note}</span>
      </div>
    </section>
  )
}

/* ---------- 保育提醒 ---------- */

function CareSection() {
  return (
    <section aria-labelledby="care-title" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-10">
      <div className="rounded-tile bg-deep p-6 text-white sm:p-10">
        <SectionTitle kicker="Care · 脆弱的高山" title="上山之前" id="care-title" onDark />
        <Expand
          items={ALPINE_CARE}
          show={2}
          onDark
          className="mt-8 grid gap-6 md:grid-cols-2"
          render={(c: AlpineFact) => (
            <li key={c.text} className="border-t border-white/15 pt-4 text-[14px] leading-[1.9] text-white/90">
              {c.text}
              <div className="mt-1">
                <Cite source={c.source} className="text-white/65" />
              </div>
            </li>
          )}
        />
      </div>
    </section>
  )
}
