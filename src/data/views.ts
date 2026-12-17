/* 全站畫面：首頁（總覽）、汶水管理處、三個遊憩區。切換一律用 React state（不用 BrowserRouter） */
import { PARK_IDS, PARK_BY_ID, isParkId, type ParkId, type ThemeTokens } from './sheipaData.ts'

export const VIEW_IDS = ['home', 'wenshui', ...PARK_IDS, 'alpine'] as const
export type ViewId = (typeof VIEW_IDS)[number]
export const DEFAULT_VIEW: ViewId = 'home'

export function isViewId(value: unknown): value is ViewId {
  return typeof value === 'string' && (VIEW_IDS as readonly string[]).includes(value)
}

/** 導覽列順序：首頁 → 汶水管理處 → 武陵 → 雪見 → 觀霧（使用者 2026/12/15 指定）；高海拔區（2026/12/17）接在最後 */
export const NAV_ORDER: readonly ViewId[] = ['home', 'wenshui', 'wuling', 'xuejian', 'guanwu', 'alpine']

export type NavItem = { id: ViewId; label: string; en: string }

export const NAV_ITEMS: readonly NavItem[] = NAV_ORDER.map((id) => {
  if (id === 'home') return { id, label: '首頁', en: 'Overview' }
  if (id === 'wenshui') return { id, label: '汶水', en: 'Wenshui' }
  if (id === 'alpine') return { id, label: '高山', en: 'Alpine' }
  const p = PARK_BY_ID[id as ParkId]
  return { id, label: p.name, en: p.en }
})

/** 首頁、汶水的主題色（跟 index.css 的 [data-park] 一致，測試會比對）。使用者 2026/12/15：首頁＝雪松岩墨＋測量金線；汶水＝湖水青＋天光水影金 */
export const VIEW_TOKENS: Readonly<Record<'home' | 'wenshui' | 'alpine', ThemeTokens>> = {
  home: { primary: '#2b3330', accent: '#a68352', glowA: 'rgb(43 51 48 / 0.06)', glowB: 'rgb(166 131 82 / 0.09)' },
  wenshui: { primary: '#2e5560', accent: '#c29763', glowA: 'rgb(46 85 96 / 0.08)', glowB: 'rgb(194 151 99 / 0.11)' },
  /** 高海拔區（2026/12/17 使用者確認模擬圖）：岩稜夜藍＋雪稜晨光 */
  alpine: { primary: '#2c3b4e', accent: '#c48a7e', glowA: 'rgb(124 158 184 / 0.14)', glowB: 'rgb(255 255 255 / 0.9)' },
}

export { isParkId }
