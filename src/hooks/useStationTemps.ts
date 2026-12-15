import { useEffect, useState } from 'react'
import { STATIONS_JSON_URLS, STATIONS_REFRESH_MS, parseStationTemps, type StationTemps } from '../data/stations'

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
      const signal = ctrl.signal
      const tryFrom = async (i: number): Promise<void> => {
        if (i >= STATIONS_JSON_URLS.length || signal.aborted) return
        try {
          const r = await fetch(STATIONS_JSON_URLS[i], { signal, cache: 'no-cache', credentials: 'omit' })
          const parsed = parseStationTemps(r.ok ? await r.json() : null)
          if (parsed) return setData(parsed)
        } catch {
          // 這個網址讀不到，換下一個
        }
        return tryFrom(i + 1)
      }
      void tryFrom(0)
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
