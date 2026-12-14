import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_PARK, isParkId, type ParkId } from './data/sheipaData'

/** localStorage 的鍵；index.html 開頁前那段小程式也用同一個字 */
const STORAGE_KEY = 'sp-park'

function readStoredPark(): ParkId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isParkId(saved) ? saved : DEFAULT_PARK
  } catch {
    // 無痕模式或瀏覽器擋 storage：照預設
    return DEFAULT_PARK
  }
}

/**
 * 目前的園區（activePark）與切換函式。
 * 規格：不用 BrowserRouter，三區一律用 React state 切換（GitHub Pages 重新整理才不會 404）。
 * 切換＝改 <html data-park>（CSS 變數跟著 0.8 秒漸變），並記在這台電腦。
 */
export function usePark() {
  const [activePark, setActiveParkState] = useState<ParkId>(readStoredPark)

  useEffect(() => {
    document.documentElement.dataset.park = activePark
    try {
      localStorage.setItem(STORAGE_KEY, activePark)
    } catch {
      // 存不了就只在這一頁生效
    }
  }, [activePark])

  const setActivePark = useCallback((next: ParkId) => {
    if (isParkId(next)) setActiveParkState(next)
  }, [])

  return { activePark, setActivePark }
}
