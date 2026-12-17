/* 首頁「園區位置」（使用者 2026/12/17：首頁要呈現園區具體位置，按下去跳過去）
   座標只用官方公開資料，查不到更準的就照實寫是哪一筆：
   - 汶水、雪見、觀霧、武陵：交通部觀光署「觀光資訊資料庫－景點」（政府資料開放平臺 7777）各筆的 PositionLat／PositionLon。
     武陵那一筆是「武陵農場」（武陵遊憩區內），不是遊客中心本身。
   - 高海拔區：中央氣象署測站清單的「雪山圈谷」自動氣象站。
   只在畫面上依經緯度標點，不載入地圖程式。 */
import type { ViewId } from './views.ts'

export type MapPoint = {
  id: Exclude<ViewId, 'home'>
  name: string
  /** 標的是哪裡（照資料原文） */
  where: string
  lon: number
  lat: number
  source: { url: string; quote: string }
}

const TOURISM = 'https://data.gov.tw/dataset/7777'
const CWA_STATIONS = 'https://www.cwa.gov.tw/Data/js/Observe/OSM/C/STMap.json'

export const MAP_POINTS: readonly MapPoint[] = [
  { id: 'wenshui', name: '汶水', where: '雪霸國家公園管理處（苗栗縣大湖鄉富興村水尾坪100號）', lon: 120.8795, lat: 24.44948, source: { url: TOURISM, quote: '雪霸國家公園／富興村水尾坪100號／24.44948, 120.8795' } },
  { id: 'xuejian', name: '雪見', where: '雪見遊憩區（苗栗縣泰安鄉梅園村7鄰雪見10號）', lon: 121.0134, lat: 24.42473, source: { url: TOURISM, quote: '雪見遊憩區／梅園村7鄰雪見10號／24.42473, 121.0134' } },
  { id: 'guanwu', name: '觀霧', where: '觀霧國家森林遊樂區（苗栗縣泰安鄉梅園村8鄰觀霧1-3號）', lon: 121.113746, lat: 24.506065, source: { url: TOURISM, quote: '觀霧國家森林遊樂區／梅園村8鄰觀霧1-3號／24.506065171717104, 121.11374599728552' } },
  { id: 'wuling', name: '武陵', where: '武陵農場（臺中市和平區武陵路3-1號）', lon: 121.30821, lat: 24.34501, source: { url: TOURISM, quote: '武陵農場／武陵路3-1號／24.34501, 121.30821' } },
  { id: 'alpine', name: '高海拔區', where: '雪山圈谷自動氣象站（海拔 3,587 公尺）', lon: 121.236339, lat: 24.388594, source: { url: CWA_STATIONS, quote: '雪山圈谷 C0F0A 121.236339 24.388594 3587' } },
]

/** 地圖範圍（經緯度）；東西寬度乘 cos(緯度) 校正，畫出來的距離比例才對 */
export const MAP_BOX = { lon0: 120.82, lon1: 121.38, lat0: 24.3, lat1: 24.56 } as const
export const MAP_ASPECT = ((MAP_BOX.lon1 - MAP_BOX.lon0) * Math.cos((24.43 * Math.PI) / 180)) / (MAP_BOX.lat1 - MAP_BOX.lat0)

/** 經緯度 → 圖上百分比位置 */
export function mapPos(lon: number, lat: number) {
  return { x: ((lon - MAP_BOX.lon0) / (MAP_BOX.lon1 - MAP_BOX.lon0)) * 100, y: ((MAP_BOX.lat1 - lat) / (MAP_BOX.lat1 - MAP_BOX.lat0)) * 100 }
}

/** 10 公里在圖上佔寬度的百分比（1 度經度約 111.32 km × cos 緯度） */
export const KM10_PCT = (10 / (111.32 * Math.cos((24.43 * Math.PI) / 180) * (MAP_BOX.lon1 - MAP_BOX.lon0))) * 100
