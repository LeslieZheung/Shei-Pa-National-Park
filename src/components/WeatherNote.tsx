import { Cloud, CloudFog, CloudRain, CloudSun, Sun, type LucideIcon } from 'lucide-react'
import { FOREST_WEATHER_SOURCE, weatherKind, type ForestWeather } from '../data/forestWeather'
import type { Park } from '../data/sheipaData'

const ICONS: Record<ReturnType<typeof weatherKind>, LucideIcon> = {
  sun: Sun,
  'sun-cloud': CloudSun,
  cloud: Cloud,
  rain: CloudRain,
  fog: CloudFog,
}

type Props = { park: Park; items: ForestWeather[]; fetchedAt: number | null; error: string | null; onDark?: boolean }

const hm = new Intl.DateTimeFormat('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Taipei' })

/** 今日天氣：林業署每小時更新；雪見不在林業署的資料裡，照實寫沒有 */
export function WeatherNote({ park, items, fetchedAt, error, onDark = false }: Props) {
  // 深色色塊上用白字
  const strong = onDark ? 'text-white' : 'text-ink'
  const soft = onDark ? 'text-white/75' : 'text-ink-soft'
  const icon = onDark ? 'text-white' : 'text-primary'
  const link = onDark ? 'decoration-white/40 hover:decoration-white' : 'decoration-ink/20 hover:decoration-primary'
  const title = park.climate.forestWeatherTitle
  const w = title ? items.find((i) => i.title === title) : undefined

  if (!title) {
    return <p className={`text-[13px] leading-relaxed ${soft}`}>雪見不屬於林業及自然保育署的森林遊樂區，暫無即時天氣資料。</p>
  }
  if (!w) {
    return (
      <p className={`text-[13px] leading-relaxed ${soft}`}>
        {fetchedAt || error ? '林業署的即時天氣暫時無法取得。' : '讀取林業署即時天氣中…'}
      </p>
    )
  }
  const Icon = ICONS[weatherKind(w.summary)]
  return (
    <div>
      <div className="flex items-center gap-3">
        <Icon aria-hidden="true" strokeWidth={1.25} className={`size-7 ${icon}`} />
        <p className={`figure text-3xl font-medium ${strong}`}>
          {w.minC}–{w.maxC}
          <span className={`ml-0.5 text-[16px] ${soft}`}>°C</span>
        </p>
        <p className={`text-[14px] ${strong}`}>{w.summary}</p>
      </div>
      <p className={`figure mt-3 text-[12px] ${soft}`}>
        {w.rainProb !== null && <>降雨機率 {w.rainProb}%　</>}
        {w.sunrise && <>日出 {w.sunrise}　</>}
        {w.sunset && <>日落 {w.sunset}</>}
      </p>
      <p className={`mt-1 text-[11px] ${soft}`}>
        資料：
        <a href={FOREST_WEATHER_SOURCE} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-2 ${link}`}>
          林業及自然保育署
        </a>
        ，每小時更新{fetchedAt ? `（${hm.format(fetchedAt)} 取得）` : ''}
      </p>
    </div>
  )
}
