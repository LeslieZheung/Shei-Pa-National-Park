import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useCallback } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Altimeter } from './components/Altimeter'
import { Hero } from './components/Hero'
import { LensSwitch } from './components/LensSwitch'
import { LandscapeSection } from './components/LandscapeSection'
import { ParkSwitcher } from './components/ParkSwitcher'
import { RidgeBand } from './components/RidgeBand'
import { SiteFooter } from './components/SiteFooter'
import { ForestrySection } from './components/ForestrySection'
import { SpeciesSection } from './components/SpeciesSection'
import { showSpecies } from './events'
import { TrailSection } from './components/TrailSection'
import { VerticalTransect } from './components/VerticalTransect'
import { findSpecies, isParkId, PARK_BY_ID } from './data/sheipaData'
import type { ViewId } from './data/views'
import { HomeView } from './components/HomeView'
import { WenshuiView } from './components/WenshuiView'
import { EASE } from './motion'
import { useForestWeather } from './hooks/useForestWeather'
import { useStationTemps } from './hooks/useStationTemps'
import { useLens } from './lens'
import { useView } from './park'

/** 頁首最上方的公部門連結（本站資料主要出處） */
const AGENCY_LINKS = [
  { name: '林業及自然保育署', short: '林業署', url: 'https://www.forest.gov.tw/' },
  { name: '雪霸國家公園管理處', short: '雪霸處', url: 'https://www.spnp.gov.tw/' },
]

/** 頁面段落（桌機在頁首右邊；手機放在最上面那一列，不然手機沒辦法跳段落） */

const PARK_SECTIONS = [
  { id: 'species', name: '代表物種', short: '物種' },
  { id: 'forestry', name: '森林與林業', short: '林業' },
  { id: 'trails', name: '經典步道', short: '步道' },
  { id: 'sources', name: '資料來源', short: '來源' },
]
const HOME_SECTIONS = [
  { id: 'realms-title', name: '四境', short: '四境' },
  { id: 'research-title', name: '保育研究', short: '研究' },
  { id: 'sources', name: '資料來源', short: '來源' },
]
const WENSHUI_SECTIONS = [
  { id: 'research', name: '研究光桌', short: '研究' },
  { id: 'trails', name: '環湖步道', short: '步道' },
  { id: 'species', name: '園區生物', short: '生物' },
  { id: 'sources', name: '資料來源', short: '來源' },
]

/**
 * 全站一頁：首頁、汶水、三區，切換只改 view（React state），不換網址、不用 BrowserRouter。
 * 主題色、背景光暈的 0.8 秒漸變由 <html data-park> 的 CSS 變數負責（index.css）；
 * 照片、文字、稜線形變用 Framer Motion，時間與曲線一致。
 */
export default function App() {
  const { view, setView } = useView()
  const { lens, setLens } = useLens()
  const park = isParkId(view) ? PARK_BY_ID[view] : null
  const weather = useForestWeather()
  const temps = useStationTemps()
  const SECTIONS = view === 'home' ? HOME_SECTIONS : view === 'wenshui' ? WENSHUI_SECTIONS : PARK_SECTIONS

  /** 換畫面：從頁面中段切過去時回到最上面 */
  const go = useCallback(
    (id: ViewId) => {
      setView(id)
      if (window.scrollY > 200) window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [setView],
  )
  /** 從首頁、汶水跳到某一區的物種卡：先切到那一區，等代表物種掛上去再叫它打開 */
  const goSpecies = useCallback(
    (id: string) => {
      const hit = findSpecies(id)
      if (!hit) return
      setView(hit.park.id)
      // 換畫面有 0.4 秒淡出淡入：等代表物種區塊出現（最多 2 秒）
      const t0 = performance.now()
      const tick = () => {
        if (document.getElementById('species-title')) showSpecies(id)
        else if (performance.now() - t0 < 2000) setTimeout(tick, 80)
      }
      setTimeout(tick, 80)
    },
    [setView],
  )

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-base focus:px-3 focus:py-2">
        跳到主要內容
      </a>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-deep text-white shadow-[0_1px_0_rgb(0_0_0/0.12)]">
        <div className="border-b border-white/10">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-x-4 px-4 py-1.5 text-[11px] tracking-wide text-white/65 sm:px-6 xl:justify-end lg:px-10">
          <nav aria-label="頁面段落" className="flex gap-x-3.5 xl:hidden">
            {SECTIONS.map((x) => (
              <a key={x.id} href={`#${x.id}`} className="py-1 text-white/80 hover:text-white">
                {x.short}
              </a>
            ))}
          </nav>
          <ul aria-label="公部門網站" className="flex items-center gap-x-3 sm:gap-x-4">
            {AGENCY_LINKS.map((a, i) => (
              <li key={a.url} className="flex items-center gap-x-3 sm:gap-x-4">
                {i > 0 && <span aria-hidden="true" className="h-2.5 w-px bg-white/20" />}
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-0.5 transition-colors duration-300 hover:text-white">
                  <span className="sm:hidden">{a.short}</span>
                  <span className="hidden sm:inline">{a.name}</span>
                  <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3 opacity-60 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px group-hover:opacity-100" />
                  <span className="sr-only">（另開新視窗）</span>
                </a>
              </li>
            ))}
          </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 px-4 pt-2 sm:flex-nowrap sm:px-6 sm:py-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10">
          <a href="#main" className="flex flex-col py-1">
            <span className="kicker hidden text-[10px] text-white/80 sm:block">Shei-Pa National Park</span>
            <span className="font-serif whitespace-nowrap text-xl font-semibold tracking-heading text-white sm:mt-1 sm:text-2xl">雪霸三境</span>
          </a>
          <ParkSwitcher view={view} onChange={go} />
          <nav aria-label="頁面段落" className="hidden gap-7 justify-self-end text-[14px] whitespace-nowrap text-white/85 xl:flex">
            {SECTIONS.map((x) => (
              <a key={x.id} href={`#${x.id}`} className="hover:text-white">
                {x.name}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={park ? 'park' : view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {view === 'home' && <HomeView lens={lens} onGo={go} onSpecies={goSpecies} />}
            {view === 'wenshui' && <WenshuiView onGo={go} onSpecies={goSpecies} />}
            {park && (
              <>
                <Hero park={park} weather={weather} temps={temps} />
                <RidgeBand park={park} />
                <VerticalTransect park={park} temps={temps} />
                <LandscapeSection park={park} />
                <SpeciesSection park={park} onPark={go} />
                <ForestrySection park={park} onSpecies={showSpecies} />
                <TrailSection park={park} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <SiteFooter />
      <LensSwitch lens={lens} onChange={setLens} />
      {park && <Altimeter park={park} />}
    </MotionConfig>
  )
}
