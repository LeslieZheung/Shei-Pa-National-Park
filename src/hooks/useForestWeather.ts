import { useEffect, useState } from 'react'
import { FOREST_WEATHER_REFRESH_MS, fetchForestWeather, type ForestWeather } from '../data/forestWeather'

type State = { items: ForestWeather[]; fetchedAt: number | null; error: string | null }

/**
 * 林業署即時天氣：開頁抓一次，之後每小時重抓；分頁切回來時超過一小時也重抓。
 * 失敗時保留上一份資料、只記錯誤訊息（畫面照舊，不跳視窗）。
 */
export function useForestWeather() {
  const [state, setState] = useState<State>({ items: [], fetchedAt: null, error: null })

  useEffect(() => {
    let ctrl: AbortController | null = null
    let last = 0

    const load = () => {
      ctrl?.abort()
      ctrl = new AbortController()
      last = Date.now()
      fetchForestWeather(ctrl.signal)
        .then((items) => setState({ items, fetchedAt: Date.now(), error: null }))
        .catch((e: unknown) => {
          if (e instanceof DOMException && e.name === 'AbortError') return
          setState((s) => ({ ...s, error: e instanceof Error ? e.message : '讀取失敗' }))
        })
    }

    load()
    const timer = window.setInterval(load, FOREST_WEATHER_REFRESH_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - last >= FOREST_WEATHER_REFRESH_MS) load()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      ctrl?.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return state
}
