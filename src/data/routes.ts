/* 分頁網址（使用者 2026/12/17：不再是一頁式，先從高海拔區切分頁）
   用 hash 網址（#/alpine/weather）：GitHub Pages 沒有伺服器端路由，hash 重新整理不會 404，也能直接分享某一頁。
   其他畫面也寫成 #/wuling 這種形式；不是 #/ 開頭的 hash（頁內錨點、舊連結）一律不理。 */
import { isViewId, type ViewId } from './views.ts'
import { topicsOf } from './parkPages.ts'

export const ALPINE_PAGES = [
  { id: 'overview', name: '總覽', en: 'Overview' },
  { id: 'weather', name: '高山天氣', en: 'Weather' },
  { id: 'landform', name: '冰河地形', en: 'Glacial landforms' },
  { id: 'peaks', name: '山岳', en: 'Peaks' },
  { id: 'huts', name: '登山與山屋', en: 'Routes & huts' },
  { id: 'plants', name: '高山植物', en: 'Alpine plants' },
  { id: 'animals', name: '高山動物', en: 'Alpine animals' },
  { id: 'geology', name: '地質與水', en: 'Geology & water' },
] as const

export type AlpinePage = (typeof ALPINE_PAGES)[number]['id']
export const DEFAULT_ALPINE_PAGE: AlpinePage = 'overview'

export function isAlpinePage(v: unknown): v is AlpinePage {
  return typeof v === 'string' && ALPINE_PAGES.some((p) => p.id === v)
}

/** 有子分頁的畫面：高海拔區＋有主題頁的遊憩區（總覽＝原本整頁） */
export type PageDef = { id: string; name: string; en: string }
export function pagesOf(view: ViewId): readonly PageDef[] | null {
  if (view === 'alpine') return ALPINE_PAGES
  const t = topicsOf(view)
  return t && t.length ? [{ id: 'overview', name: '總覽', en: 'Overview' }, ...t.map((x) => ({ id: x.id, name: x.name, en: x.id }))] : null
}

export type Route = { view: ViewId; page: string }

/** '#/alpine/weather' → { view: 'alpine', page: 'weather' }；看不懂（含頁內錨點 #species）回 null */
export function parseHash(hash: string): Route | null {
  const m = /^#\/(?:([a-z]+)(?:\/([a-z]+))?\/?)?$/.exec(hash)
  if (!m) return null
  const view = m[1] ?? 'home'
  if (!isViewId(view)) return null
  const pages = pagesOf(view)
  const page = pages && pages.some((p) => p.id === m[2]) ? (m[2] as string) : 'overview'
  return { view, page }
}

export function formatHash(r: Route): string {
  if (r.view === 'home') return '#/'
  return pagesOf(r.view) && r.page !== 'overview' ? `#/${r.view}/${r.page}` : `#/${r.view}`
}
