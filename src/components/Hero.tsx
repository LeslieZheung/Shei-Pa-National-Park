import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Mountain } from 'lucide-react'
import type { ForestWeather } from '../data/forestWeather'
import { parkStationTemp, type StationTemps } from '../data/stations'
import { elevationKicker } from '../data/derive'
import type { Park } from '../data/sheipaData'
import { EASE, fmtInt } from '../motion'
import { Photo, PhotoCredit } from './Photo'
import { NavLinks } from './NavLinks'
import { WeatherNote } from './WeatherNote'

const swap = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.7, ease: EASE },
}

type Weather = { items: ForestWeather[]; fetchedAt: number | null; error: string | null }

/**
 * 主視覺（林業署網站的格狀色塊版面）：
 * 左 8 欄大照片、白字標題壓在照片上、右上角直排短句；右 4 欄三個資訊色塊（天氣、海拔、引言）。
 */
export function Hero({ park, weather, temps }: { park: Park; weather: Weather; temps: StationTemps | null }) {
  const heroId = park.photos.hero
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-8 lg:pb-14">
      {/* 寬螢幕（xl 以上才左右兩欄，lg 時右欄太窄會把照片撐高）：大照片固定 50rem 高（四區一樣大，使用者 2026/12/17）；右欄最後一張卡片撐滿剩下的高度 */}
      <div className="grid gap-3 xl:grid-cols-12 xl:grid-rows-[auto_auto_1fr] xl:gap-4">
        {/* 大照片＋標題 */}
        <div className="relative min-h-[26rem] overflow-hidden rounded-tile sm:min-h-[32rem] xl:col-span-8 xl:row-span-3 xl:min-h-[50rem]">
          <AnimatePresence initial={false}>
            <motion.div
              key={heroId}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <Photo id={heroId} eager className="absolute inset-0" />
            </motion.div>
          </AnimatePresence>
          {/* 文字底下壓一層由下往上的暗色，白字才看得清楚 */}
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 via-40% to-transparent" />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={park.id} {...swap} className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
              <p className="kicker text-white/85">{elevationKicker(park)}</p>
              <h1 id="hero-title" className="mt-4 text-[3.25rem] leading-[1.15] text-white sm:text-[4.5rem]">
                {park.name}
              </h1>
              <p className="mt-2 font-serif text-lg font-semibold tracking-heading text-white/85">{park.fullName}</p>
            </motion.div>
          </AnimatePresence>

          {/* 直排短句＋1px 垂直細線 */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={park.verse}
              {...swap}
              aria-hidden="true"
              className="absolute top-6 right-6 hidden flex-col items-center gap-3 text-white sm:flex"
            >
              <span className="h-10 w-px bg-white/60" />
              <p className="verse text-[15px] text-white">{park.verse}</p>
              <span className="h-16 w-px bg-white/60" />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 天氣（深色色塊） */}
        <div className="rounded-tile bg-deep p-6 text-white xl:col-span-4">
          <p className="kicker text-white/75">Today · 今日天氣</p>
          <div className="mt-4">
            <WeatherNote park={park} {...weather} station={parkStationTemp(park.id, temps)} onDark />
          </div>
        </div>

        {/* 海拔（主色色塊） */}
        <div className="grid grid-cols-2 rounded-tile bg-primary text-white xl:col-span-4">
          <div className="border-r border-white/15 p-6">
            <p className="kicker text-white/75">Elevation</p>
            <Mountain aria-hidden="true" strokeWidth={1.25} className="mt-4 size-6 text-white/80" />
            <p className="mt-3 text-[13px] leading-relaxed">{park.elevation.text}</p>
          </div>
          <div className="p-6">
            <p className="kicker text-white/75">Landmark</p>
            <p className="figure mt-4 text-3xl font-medium">
              {fmtInt.format(park.elevation.landmark.elevation)}
              <span className="ml-1 text-sm text-white/70">m</span>
            </p>
            <p className="mt-2 text-[13px] text-white/85">{park.elevation.landmark.name}</p>
          </div>
          {/* 武陵：官網同一頁寫地區 1,750 公尺以上、遊客中心約 1,717 公尺，照原文並列並說明（2026/12/17 獨立審查） */}
          {park.elevation.min !== null && park.elevation.landmark.elevation < park.elevation.min && (
            <p className="col-span-2 border-t border-white/15 px-6 py-3 text-[11px] leading-relaxed text-white/75">
              雪霸處同一頁寫地區海拔 {fmtInt.format(park.elevation.min)} 公尺以上、{park.elevation.landmark.name}標高約 {fmtInt.format(park.elevation.landmark.elevation)} 公尺，兩個數字照原文並列。
            </p>
          )}
          {/* Google 地圖導航（使用者 2026/12/17）：橫跨整個色塊，手機上不擠 */}
          <div className="col-span-2 border-t border-white/15 px-6 py-4">
            <NavLinks view={park.id} onDark />
          </div>
        </div>

        {/* 引言（白色色塊） */}
        <div className="flex flex-col rounded-tile border border-hair bg-surface p-6 xl:col-span-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={park.id} {...swap}>
              <p className="text-[14px] leading-[1.95] text-ink-soft">{park.intro.text}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="關鍵字">
                {park.keywords.map((k) => (
                  <li key={k} className="rounded-full bg-primary/8 px-3 py-1 text-[12px] text-primary">
                    {k}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
          <a href="#species" className="group mt-auto flex items-center gap-2 pt-5 text-[14px] text-primary">
            認識代表物種
            <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
          </a>
        </div>
      </div>
      <PhotoCredit id={heroId} className="mt-3" />
    </section>
  )
}
