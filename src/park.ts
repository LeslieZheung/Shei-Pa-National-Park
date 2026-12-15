import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_VIEW, isViewId, type ViewId } from './data/views'

/** localStorage 的鍵；index.html 開頁前那段小程式也用同一個字 */
const STORAGE_KEY = 'sp-park'

function readStoredView(): ViewId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isViewId(saved) ? saved : DEFAULT_VIEW
  } catch {
    // 無痕模式或瀏覽器擋 storage：照預設
    return DEFAULT_VIEW
  }
}

/**
 * 目前的畫面（首頁、汶水、三個遊憩區）與切換函式。
 * 規格：不用 BrowserRouter，一律用 React state 切換（GitHub Pages 重新整理才不會 404）。
 * 切換＝改 <html data-park>（CSS 變數跟著 0.8 秒漸變），並記在這台電腦。
 */
export function useView() {
  const [view, setViewState] = useState<ViewId>(readStoredView)

  useEffect(() => {
    document.documentElement.dataset.park = view
    try {
      localStorage.setItem(STORAGE_KEY, view)
    } catch {
      // 存不了就只在這一頁生效
    }
  }, [view])

  const setView = useCallback((next: ViewId) => {
    if (isViewId(next)) setViewState(next)
  }, [])

  return { view, setView }
}
