import { useEffect, useState } from 'react'
import { STATIONS_JSON_URL, STATIONS_REFRESH_MS, parseStationTemps, type StationTemps } from '../data/stations'

/**
 * 三個測站的即時氣溫：開頁讀一次，之後每小時重讀；分頁切回來時超過一小時也重讀。
 * 讀不到（還沒設定授權碼、網路問題）就是 null，畫面照舊。
 */
export function useStationTemps(): StationTemps | null {
  const [data, setData] = useState<StationTemps | null>(null)

  useEffect(() => {
    let ctrl: AbortController | null = null
    let last = 0
    const load = () => {
      ctrl?.abort()
      ctrl = new AbortController()
      last = Date.now()
      fetch(STATIONS_JSON_URL, { signal: ctrl.signal, cache: 'no-cache', credentials: 'omit' })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          const parsed = parseStationTemps(json)
          if (parsed) setData(parsed)
        })
        .catch(() => {
          // 讀不到就保留上一份
        })
    }
    load()
    const timer = window.setInterval(load, STATIONS_REFRESH_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - last >= STATIONS_REFRESH_MS) load()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      ctrl?.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return data
}
