import { Cloud, CloudFog, CloudRain, CloudSun, Sun, type LucideIcon } from 'lucide-react'
import { FOREST_WEATHER_SOURCE, weatherKind, type ForestWeather } from '../data/forestWeather'
import type { Park } from '../data/sheipaData'
import { CWA_FARM_FORECAST, CWA_OPEN_DATA, type parkStationTemp } from '../data/stations'

const ICONS: Record<ReturnType<typeof weatherKind>, LucideIcon> = {
  sun: Sun,
  'sun-cloud': CloudSun,
  cloud: Cloud,
  rain: CloudRain,
  fog: CloudFog,
}

type Station = ReturnType<typeof parkStationTemp>
type Props = { park: Park; items: ForestWeather[]; fetchedAt: number | null; error: string | null; station?: Station; onDark?: boolean }

const hm = new Intl.DateTimeFormat('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Taipei' })

/**
 * 今日天氣：大字＝這一區自己測站的即時氣溫（中央氣象署實測，單一數字）；
 * 林業署的今日預報（最低～最高、天氣、降雨、日出日落）放在下面。測站沒資料時大字才退回預報範圍，不拿別站推算。
 * 雪見不在林業署的資料裡，只有測站。
 */
export function WeatherNote({ park, items, fetchedAt, error, station = null, onDark = false }: Props) {
  // 深色色塊上用白字
  const strong = onDark ? 'text-white' : 'text-ink'
  const soft = onDark ? 'text-white/75' : 'text-ink-soft'
  const icon = onDark ? 'text-white' : 'text-primary'
  const link = onDark ? 'decoration-white/40 hover:decoration-white' : 'decoration-ink/20 hover:decoration-primary'
  const title = park.climate.forestWeatherTitle
  const w = title ? items.find((i) => i.title === title) : undefined
  const live = station?.temp ?? null
  const fc = live ? null : (station?.forecast ?? null)
  // 「觀霧分站」本身就有「站」字，不再接「測站」
  const stName = station ? (station.station.name.endsWith('站') ? station.station.name : `${station.station.name}測站`) : ''
  const Icon = w ? ICONS[weatherKind(w.summary)] : null
  const a = (href: string, text: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-2 ${link}`}>
      {text}
    </a>
  )

  return (
    <div>
      <div className="flex items-center gap-3">
        {Icon && <Icon aria-hidden="true" strokeWidth={1.25} className={`size-7 ${icon}`} />}
        {live ? (
          <p className={`figure text-3xl font-medium ${strong}`}>
            {live.tempC.toFixed(1)}
            <span className={`ml-0.5 text-[16px] ${soft}`}>°C</span>
          </p>
        ) : fc ? (
          <p className={`figure text-3xl font-medium ${strong}`}>
            {fc.tempC}
            <span className={`ml-0.5 text-[16px] ${soft}`}>°C</span>
          </p>
        ) : w ? (
          <p className={`figure text-3xl font-medium ${strong}`}>
            {w.minC}–{w.maxC}
            <span className={`ml-0.5 text-[16px] ${soft}`}>°C</span>
          </p>
        ) : null}
        {w && <p className={`text-[14px] ${strong}`}>{w.summary}</p>}
      </div>

      {station && (
        <p className={`figure mt-2 text-[12px] ${soft}`}>
          {live
            ? `${stName}（海拔 ${station.station.elevation.toLocaleString('en-US')} m）${hm.format(Date.parse(live.obsTime))} 實測`
            : fc
              ? `${stName}暫無實測；上方為中央氣象署「${fc.name}」${hm.format(Date.parse(fc.at))} 預報`
              : `${stName}目前沒有即時氣溫（缺測或尚未更新）${w ? '，上方為今日預報' : ''}`}
        </p>
      )}

      {w ? (
        <p className={`figure mt-1 text-[12px] ${soft}`}>
          {(live || fc) && <>今日預報 {w.minC}–{w.maxC}°C　</>}
          {w.rainProb !== null && <>降雨機率 {w.rainProb}%　</>}
          {w.sunrise && <>日出 {w.sunrise}　</>}
          {w.sunset && <>日落 {w.sunset}</>}
        </p>
      ) : title ? (
        <p className={`mt-1 text-[12px] ${soft}`}>{fetchedAt || error ? '林業署的今日預報暫時無法取得。' : '讀取林業署今日預報中…'}</p>
      ) : !station?.temp ? (
        <p className={`mt-1 text-[13px] leading-relaxed ${soft}`}>雪見不屬於林業及自然保育署的森林遊樂區，沒有林業署的今日預報。</p>
      ) : null}

      <p className={`mt-1 text-[11px] ${soft}`}>
        資料：{station && <>{fc ? a(CWA_FARM_FORECAST, '中央氣象署') : a(CWA_OPEN_DATA, '中央氣象署')}{fc ? '育樂天氣預報' : '測站實測'}{w || title ? '、' : ''}</>}
        {title && <>{a(FOREST_WEATHER_SOURCE, '林業及自然保育署')}今日預報{fetchedAt ? `（${hm.format(fetchedAt)} 取得）` : ''}</>}
      </p>
    </div>
  )
}
