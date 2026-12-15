import { useCallback, useEffect, useState } from 'react'

/** 日間光影／暮色夜觀：只換底色與文字色，主題色（三園區）不變 */
export type Lens = 'day' | 'night'

/** localStorage 的鍵；index.html 開頁前那段小程式也用同一個字 */
const STORAGE_KEY = 'sp-lens'

export function isLens(v: unknown): v is Lens {
  return v === 'day' || v === 'night'
}

function readStoredLens(): Lens {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isLens(saved) ? saved : 'day'
  } catch {
    return 'day'
  }
}

/** 切換＝改 <html data-lens>（CSS 變數 0.8 秒漸變），並記在這台電腦 */
export function useLens() {
  const [lens, setLensState] = useState<Lens>(readStoredLens)

  useEffect(() => {
    document.documentElement.dataset.lens = lens
    try {
      localStorage.setItem(STORAGE_KEY, lens)
    } catch {
      // 存不了就只在這一頁生效
    }
  }, [lens])

  const setLens = useCallback((next: Lens) => {
    if (isLens(next)) setLensState(next)
  }, [])

  return { lens, setLens }
}
