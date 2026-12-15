import { MotionConfig } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Altimeter } from './components/Altimeter'
import { Hero } from './components/Hero'
import { LensSwitch } from './components/LensSwitch'
import { LandscapeSection } from './components/LandscapeSection'
import { ParkSwitcher } from './components/ParkSwitcher'
import { RidgeBand } from './components/RidgeBand'
import { SiteFooter } from './components/SiteFooter'
import { SpeciesSection } from './components/SpeciesSection'
import { TrailSection } from './components/TrailSection'
import { VerticalTransect } from './components/VerticalTransect'
import { PARK_BY_ID } from './data/sheipaData'
import { useForestWeather } from './hooks/useForestWeather'
import { useStationTemps } from './hooks/useStationTemps'
import { useLens } from './lens'
import { usePark } from './park'

/** 頁首最上方的公部門連結（本站資料主要出處） */
const AGENCY_LINKS = [
  { name: '林業及自然保育署', url: 'https://www.forest.gov.tw/' },
  { name: '雪霸國家公園管理處', url: 'https://www.spnp.gov.tw/' },
]

/**
 * 首頁：三區共用一頁，切換只改 activePark（React state），不換網址、不用 BrowserRouter。
 * 主題色、背景光暈的 0.8 秒漸變由 <html data-park> 的 CSS 變數負責（index.css）；
 * 照片、文字、稜線形變用 Framer Motion，時間與曲線一致。
 */
export default function App() {
  const { activePark, setActivePark } = usePark()
  const { lens, setLens } = useLens()
  const park = PARK_BY_ID[activePark]
  const weather = useForestWeather()
  const temps = useStationTemps()

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-base focus:px-3 focus:py-2">
        跳到主要內容
      </a>

      <header className="sticky top-0 z-40 bg-deep text-white">
        <div className="border-b border-white/10">
          <ul aria-label="公部門網站" className="mx-auto flex max-w-7xl items-center justify-end gap-x-4 px-4 py-1.5 text-[11px] tracking-wide text-white/65 sm:px-6 lg:px-10">
            {AGENCY_LINKS.map((a, i) => (
              <li key={a.url} className="flex items-center gap-x-4">
                {i > 0 && <span aria-hidden="true" className="h-2.5 w-px bg-white/20" />}
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-0.5 transition-colors duration-300 hover:text-white">
                  {a.name}
                  <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3 opacity-60 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px group-hover:opacity-100" />
                  <span className="sr-only">（另開新視窗）</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-x-4 px-4 py-2 sm:px-6 sm:py-3 lg:px-10">
          <a href="#main" className="flex flex-col py-1">
            <span className="kicker hidden text-[10px] text-white/80 sm:block">Shei-Pa National Park</span>
            <span className="font-serif whitespace-nowrap text-xl font-semibold tracking-heading text-white sm:mt-1 sm:text-2xl">雪霸三境</span>
          </a>
          <nav aria-label="頁面段落" className="hidden gap-8 text-[14px] text-white/85 lg:flex">
            <a href="#species" className="hover:text-white">代表物種</a>
            <a href="#trails" className="hover:text-white">經典步道</a>
            <a href="#sources" className="hover:text-white">資料來源</a>
          </nav>
          <ParkSwitcher activePark={activePark} onChange={setActivePark} />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero park={park} weather={weather} />
        <RidgeBand park={park} />
        <VerticalTransect park={park} temps={temps} />
        <LandscapeSection park={park} />
        <SpeciesSection park={park} onPark={setActivePark} />
        <TrailSection park={park} />
      </main>

      <SiteFooter />
      <LensSwitch lens={lens} onChange={setLens} />
      <Altimeter park={park} />
    </MotionConfig>
  )
}
