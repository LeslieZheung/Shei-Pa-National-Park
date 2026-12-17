import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_ALPINE_PAGE, formatHash, parseHash, type AlpinePage, type Route } from './data/routes'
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

function readRoute(): Route {
  return parseHash(window.location.hash) ?? { view: readStoredView(), page: DEFAULT_ALPINE_PAGE }
}

/**
 * 目前的畫面（首頁、汶水、三個遊憩區、高海拔區＋分頁）與切換函式。
 * 2026/12/17 起網址用 hash（#/alpine/weather）：可以分享、上一頁能回去；GitHub Pages 重新整理不會 404（仍不用 BrowserRouter）。
 * 網址沒有路由時照上次記在這台電腦的畫面。切換＝改 <html data-park>（CSS 變數跟著 0.8 秒漸變）。
 */
export function useView() {
  const [route, setRoute] = useState<Route>(readRoute)

  useEffect(() => {
    document.documentElement.dataset.park = route.view
    try {
      localStorage.setItem(STORAGE_KEY, route.view)
    } catch {
      // 存不了就只在這一頁生效
    }
  }, [route])

  // 上一頁／下一頁、手動改網址
  useEffect(() => {
    const onHash = () => {
      const r = parseHash(window.location.hash)
      if (r) setRoute((cur) => (cur.view === r.view && cur.page === r.page ? cur : r))
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
    }
  }, [])

  const go = useCallback((next: Route) => {
    if (!isViewId(next.view)) return
    const want = formatHash(next)
    if (window.location.hash !== want) window.history.pushState(null, '', want)
    setRoute(next)
  }, [])

  const setView = useCallback((view: ViewId) => go({ view, page: DEFAULT_ALPINE_PAGE }), [go])
  const setPage = useCallback((page: AlpinePage) => go({ view: 'alpine', page }), [go])

  return { view: route.view, page: route.page, setView, setPage }
}
