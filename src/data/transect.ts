/* =========================================================================
   雪霸三境 垂直海拔橫切面的資料
   -------------------------------------------------------------------------
   植群帶的界線：官方沒有一份「雪霸全區各植群帶起訖海拔」的表，
   所以只用公部門對各地點林相的描述，界線取概略值（畫面寫「概略」）：
   - 2,000 m：觀霧遊憩區「海拔2000-2500公尺」、「針葉樹林與闊葉樹林交會地帶」（雪霸處）
   - 2,800、3,500 m：林業署「冷杉林廣泛分布於2800～3500公尺之間」
   2026/12/14 讀取；各帶的出處附在 source。
   ========================================================================= */
import type { ParkId, Source } from './sheipaData'

export const TRANSECT_RANGE = { min: 1500, max: 3900 } as const

export type Zone = {
  id: string
  name: string
  /** 概略下限、上限（公尺）；最上面一帶沒有上限 */
  minM: number
  maxM: number | null
  plants: string
  source: Source
}

const G = 'https://www.spnp.gov.tw/ch/mountaininfo/guanwu-recreation-area'
const X = 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area'
const FIR = 'https://www.forest.gov.tw/0008037'

export const ZONES: readonly Zone[] = [
  {
    id: 'broadleaf',
    name: '中海拔闊葉林',
    minM: 1500,
    maxM: 2000,
    plants: '樟科、殼斗科為主，例如紅楠、杏葉石櫟；雪見林間步道可體驗這一帶的森林。',
    source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP001', quote: '以樟科及殼斗科植物為主要的闊葉樹種' },
  },
  {
    id: 'cloud',
    name: '針闊葉交會的雲霧森林',
    minM: 2000,
    maxM: 2800,
    plants: '終年濕潤、多霧，孕育檜木林；常見紅檜、臺灣扁柏、臺灣鐵杉，林下蕨類豐富。',
    source: { url: G, quote: '針葉樹林與闊葉樹林交會地帶，亦是典型的雲霧森林' },
  },
  {
    id: 'fir',
    name: '臺灣冷杉林',
    minM: 2800,
    maxM: 3500,
    plants: '臺灣冷杉為主，林下多旺盛的玉山箭竹，開闊處形成箭竹草原。',
    source: { url: FIR, quote: '冷杉林廣泛分布於2800～3500公尺之間' },
  },
  {
    id: 'alpine',
    name: '玉山圓柏與高山植群',
    minM: 3500,
    maxM: null,
    plants: '玉山圓柏灌叢與高山植物，根群可保持高山土壤。',
    source: { url: FIR, quote: '即玉山圓柏與臺灣冷杉林' },
  },
]

export function zoneAt(m: number): Zone | null {
  return ZONES.find((z) => m >= z.minM && (z.maxM === null || m < z.maxM)) ?? null
}

export type TransectMark = { name: string; label: string; elevation: number; park: ParkId | null; source: Source }

const SNOW = 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route'
const W = 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area'

/** 橫切面上的地標（海拔都是公部門公布的數字） */
export const TRANSECT_MARKS: readonly TransectMark[] = [
  { name: '武陵遊客中心', label: '武陵', elevation: 1717, park: 'wuling', source: { url: W, quote: '武陵遊客中心標高約1,717公尺' } },
  { name: '雪見遊客中心', label: '雪見', elevation: 1877, park: 'xuejian', source: { url: X, quote: '雪見遊客中心標高約1,877公尺' } },
  { name: '觀霧山椒魚生態中心', label: '觀霧', elevation: 2050, park: 'guanwu', source: { url: G, quote: '海拔2000-2500公尺' } },
  { name: '七卡山莊', label: '七卡山莊', elevation: 2460, park: null, source: { url: W, quote: '七卡山莊海拔2,460公尺' } },
  { name: '雪山東峰', label: '雪山東峰', elevation: 3201, park: null, source: { url: SNOW, quote: '雪山東峰3201公尺' } },
  { name: '雪山主峰', label: '雪山主峰', elevation: 3886, park: null, source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP002', quote: '2140~3886公尺' } },
]

/** 氣溫垂直遞減率的出處（中央氣象署） */
export const LAPSE_SOURCE = {
  rate: 0.6,
  source: {
    url: 'https://photino.cwa.gov.tw/rdcweb/lib/clm/rep/2008_rep.pdf',
    quote: '溫度按0.6℃/100m 調整為原則',
    note: '中央氣象局《臺灣氣候變化統計報告 1897～2008》；同報告指出山區實測約 0.3～0.6℃',
  },
} as const
