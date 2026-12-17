/* 三個遊憩區的子分頁（使用者 2026/12/17：武陵、雪見、觀霧照高山區一樣開子網站，內容夠深才做）。
   總覽＝原本的整頁；其他分頁＝主題頁：大字數字＋照片＋有出處的事實。資料在 parks/<園區>.ts。 */
import type { AlpineFact } from './alpineData.ts'
import type { PhotoId } from './photos.ts'
import type { Source } from './sheipaData.ts'
import { XUEJIAN_TOPICS } from './parks/xuejian.ts'

export type TopicStat = { value: string; unit: string; label: string; year: string; source: Source }
export type TopicPage = {
  id: string
  name: string
  blurb: string
  photos: readonly PhotoId[]
  stats: readonly TopicStat[]
  facts: readonly AlpineFact[]
}

export const PARK_TOPICS: Partial<Record<string, readonly TopicPage[]>> = {
  xuejian: XUEJIAN_TOPICS,
}

export function topicsOf(view: string): readonly TopicPage[] | null {
  return Object.prototype.hasOwnProperty.call(PARK_TOPICS, view) ? (PARK_TOPICS[view] ?? null) : null
}
