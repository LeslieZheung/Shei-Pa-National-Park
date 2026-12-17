import { BackToTop } from './components/BackToTop'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useCallback } from 'react'
import { Altimeter } from './components/Altimeter'
import { Hero } from './components/Hero'
import { LensSwitch } from './components/LensSwitch'
import { LandscapeSection } from './components/LandscapeSection'
import { ParkSwitcher } from './components/ParkSwitcher'
import { RidgeBand } from './components/RidgeBand'
import { SiteFooter } from './components/SiteFooter'
import { ForestrySection } from './components/ForestrySection'
import { SpeciesSection } from './components/SpeciesSection'
import { MoreSpecies } from './components/MoreSpecies'
import { showSpecies } from './events'
import { TrailSection } from './components/TrailSection'
import { VerticalTransect } from './components/VerticalTransect'
import { isParkId, PARK_BY_ID } from './data/sheipaData'
import { findAnySpecies } from './data/speciesIndex'
import type { ViewId } from './data/views'
import { HomeView } from './components/HomeView'
import { WenshuiView } from './components/WenshuiView'
import { AlpineView } from './components/AlpineView'
import { EASE } from './motion'
import { useForestWeather } from './hooks/useForestWeather'
import { useStationTemps } from './hooks/useStationTemps'
import { useLens } from './lens'
import { useView } from './park'
import { pagesOf, type AlpinePage } from './data/routes'
import { TopicCards, TopicView } from './components/TopicView'
import { alpinePageOf } from './data/alpineSpecies'


/** 頁面段落（放在園區切換鈕下面一列） */

const PARK_SECTIONS = [
  { id: 'species', name: '代表物種', short: '物種' },
  { id: 'forestry', name: '森林與林業', short: '林業' },
  { id: 'trails', name: '經典步道', short: '步道' },
  { id: 'sources', name: '資料來源', short: '來源' },
]
const HOME_SECTIONS = [
  { id: 'map-title', name: '園區位置', short: '位置' },
  { id: 'realms-title', name: '五區', short: '五區' },
  { id: 'research-title', name: '保育研究', short: '研究' },
  { id: 'sources', name: '資料來源', short: '來源' },
]
const WENSHUI_SECTIONS = [
  { id: 'research', name: '研究光桌', short: '研究' },
  { id: 'garden', name: '原生植物園區', short: '植物' },
  { id: 'species', name: '園區生物', short: '生物' },
  { id: 'sources', name: '資料來源', short: '來源' },
]

/**
 * 全站一頁：首頁、汶水、三區、高海拔區，切換只改 view（React state），不換網址、不用 BrowserRouter。
 * 主題色、背景光暈的 0.8 秒漸變由 <html data-park> 的 CSS 變數負責（index.css）；
 * 照片、文字、稜線形變用 Framer Motion，時間與曲線一致。
 */
export default function App() {
  const { view, page, setView, setPage } = useView()
  const { lens, setLens } = useLens()
  const park = isParkId(view) ? PARK_BY_ID[view] : null
  const weather = useForestWeather()
  const temps = useStationTemps()
  const pages = pagesOf(view)
  const SECTIONS = view === 'home' ? HOME_SECTIONS : view === 'wenshui' ? WENSHUI_SECTIONS : PARK_SECTIONS

  /** 換畫面：從頁面中段切過去時回到最上面 */
  const go = useCallback(
    (id: ViewId) => {
      setView(id)
      if (window.scrollY > 200) window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [setView],
  )
  /** 高海拔區換分頁：回到最上面 */
  const goPage = useCallback(
    (p: string) => {
      setPage(view, p)
      window.scrollTo({ top: 0, behavior: window.scrollY > 200 ? 'smooth' : 'auto' })
    },
    [setPage, view],
  )
  /** 從首頁、汶水跳到某一區的物種卡：先切到那一區，等代表物種掛上去再叫它打開 */
  const goSpecies = useCallback(
    (id: string) => {
      const hit = findAnySpecies(id)
      if (!hit) return
      if (hit.park.id === 'alpine') setPage('alpine', alpinePageOf(hit.species))
      else setView(hit.park.id)
      // 換畫面有 0.4 秒淡出淡入：等代表物種區塊出現（最多 2 秒）
      const t0 = performance.now()
      const tick = () => {
        if (document.getElementById('species-title')) showSpecies(id)
        else if (performance.now() - t0 < 2000) setTimeout(tick, 80)
      }
      setTimeout(tick, 80)
    },
    [setView, setPage],
  )

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-base focus:px-3 focus:py-2">
        跳到主要內容
      </a>

      {/* 頁首：通透霧白玻璃（使用者 2026/12/15：取消整塊深色與最上方細條）；公部門連結移到頁尾 */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-base/85 text-ink backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 px-4 pt-2 sm:flex-nowrap sm:px-6 sm:py-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10">
          <a href="#main" className="flex flex-col py-1">
            <span className="kicker hidden text-[10px] text-ink-soft sm:block">Shei-Pa National Park</span>
            <span className="font-serif whitespace-nowrap text-xl font-semibold tracking-heading text-ink sm:mt-1 sm:text-2xl">雪霸山林誌</span>
          </a>
          <div className="flex items-center gap-6 sm:order-last lg:justify-self-end">
            <LensSwitch lens={lens} onChange={setLens} />
          </div>
          <ParkSwitcher view={view} onChange={go} />
        </div>
        {/* 段落捷徑：一律放在園區切換鈕下面一列（使用者 2026/12/17：不要放在園區選項旁邊）；桌機置中對齊切換鈕，手機用短名稱 */}
        {pages ? (
          <nav aria-label="分頁" className="mx-auto flex max-w-7xl gap-x-4 overflow-x-auto border-t border-ink/5 px-4 py-1.5 text-[12px] whitespace-nowrap text-ink-soft [scrollbar-width:none] sm:gap-x-6 sm:px-6 sm:text-[13px] lg:justify-center lg:gap-x-7 lg:px-10">
            {pages.map((x) => (
              <a
                key={x.id}
                href={x.id === 'overview' ? `#/${view}` : `#/${view}/${x.id}`}
                aria-current={page === x.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  goPage(x.id)
                }}
                className={`relative py-0.5 transition-colors duration-300 ${page === x.id ? 'text-ink' : 'hover:text-ink'}`}
              >
                {x.name}
                {page === x.id && <motion.span layoutId="alpine-page-line" aria-hidden="true" className="absolute inset-x-0 -bottom-1.5 h-[1.5px] rounded-full bg-accent" transition={{ duration: 0.5, ease: EASE }} />}
              </a>
            ))}
          </nav>
        ) : (
        <nav aria-label="頁面段落" className="mx-auto flex max-w-7xl gap-x-4 border-t border-ink/5 px-4 py-1.5 text-[12px] whitespace-nowrap text-ink-soft sm:gap-x-6 sm:px-6 sm:text-[13px] lg:justify-center lg:gap-x-8 lg:px-10">
          {SECTIONS.map((x) => (
            <a
              key={x.id}
              href={`#${x.id}`}
              onClick={(e) => {
                const el = document.getElementById(x.id)
                if (!el) return
                e.preventDefault()
                el.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className="py-0.5 transition-colors duration-300 hover:text-ink"
            >
              <span className="sm:hidden">{x.short}</span>
              <span className="hidden sm:inline">{x.name}</span>
            </a>
          ))}
        </nav>
        )}
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pages ? `${view}-${page}` : view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {view === 'home' && <HomeView lens={lens} onGo={go} onSpecies={goSpecies} />}
            {view === 'wenshui' && <WenshuiView onGo={go} onSpecies={goSpecies} />}
            {view === 'alpine' && <AlpineView page={page as AlpinePage} onPage={goPage} temps={temps} onGo={go} />}
            {park && page !== 'overview' && <TopicView view={park.id} page={page} onPage={goPage} />}
            {park && page === 'overview' && (
              <>
                <Hero park={park} weather={weather} temps={temps} />
                <RidgeBand park={park} />
                <TopicCards view={park.id} onPage={goPage} />
                <VerticalTransect park={park} temps={temps} />
                <LandscapeSection park={park} />
                <SpeciesSection park={park} onPark={go} />
                <MoreSpecies area={park.id} />
                <ForestrySection park={park} onSpecies={showSpecies} />
                <TrailSection park={park} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      <BackToTop />

      <SiteFooter />
      {park && <Altimeter park={park} />}
    </MotionConfig>
  )
}
