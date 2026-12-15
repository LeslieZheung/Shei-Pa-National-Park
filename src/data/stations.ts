/* =========================================================================
   遊客中心旁的中央氣象署測站：即時氣溫（海拔橫切面用）
   -------------------------------------------------------------------------
   測站代號、名稱、海拔取自中央氣象署網站測站清單
   https://www.cwa.gov.tw/Data/js/Observe/OSM/C/STMap.json（2026/12/14 讀取）。
   氣溫由 GitHub Actions 每小時用中央氣象署開放資料平臺（需授權碼，存在 GitHub Secret，
   不放進網頁）抓一次，寫到 weather-data 分支的 stations.json；網頁每小時讀那個檔。
   格式任何一處對不上就當作沒有資料（畫面照舊，只是不顯示氣溫）。
   ========================================================================= */

export const CWA_OPEN_DATA = 'https://opendata.cwa.gov.tw/'
/**
 * 先讀跟網站同一個網址的 stations.json（部署時從 weather-data 分支複製進去；有些網路連不到 raw.githubusercontent.com，
 * 2026/12/15 使用者的網路就是），讀不到再讀 weather-data 分支的原始檔。
 */
export const STATIONS_JSON_URLS = [
  `${import.meta.env?.BASE_URL ?? '/'}stations.json`,
  'https://raw.githubusercontent.com/LeslieZheung/Shei-Pa-National-Park/weather-data/stations.json',
] as const
export const STATIONS_REFRESH_MS = 60 * 60 * 1000

export type StationId = 'A0F010' | 'C0E940' | 'C0E960'

export const STATIONS: readonly { id: StationId; name: string; park: 'wuling' | 'xuejian' | 'guanwu'; elevation: number }[] = [
  { id: 'A0F010', name: '武陵', park: 'wuling', elevation: 1804 },
  { id: 'C0E940', name: '雪見', park: 'xuejian', elevation: 1881 },
  { id: 'C0E960', name: '觀霧分站', park: 'guanwu', elevation: 2094 },
]

export type StationTemp = { id: StationId; tempC: number; obsTime: string }
export type StationTemps = { fetchedAt: string; stations: StationTemp[] }

const IDS = new Set<string>(STATIONS.map((s) => s.id))
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/

/** 驗證 weather-data 分支的 stations.json；不合格的那一筆略過，整份不像樣回 null */
export function parseStationTemps(json: unknown): StationTemps | null {
  if (!json || typeof json !== 'object') return null
  const rec = json as Record<string, unknown>
  if (typeof rec.fetchedAt !== 'string' || !ISO_RE.test(rec.fetchedAt) || !Array.isArray(rec.stations)) return null
  const stations: StationTemp[] = []
  for (const s of rec.stations.slice(0, 10)) {
    if (!s || typeof s !== 'object') continue
    const r = s as Record<string, unknown>
    if (typeof r.id !== 'string' || !IDS.has(r.id)) continue
    if (typeof r.tempC !== 'number' || !Number.isFinite(r.tempC) || r.tempC < -30 || r.tempC > 40) continue
    if (typeof r.obsTime !== 'string' || !ISO_RE.test(r.obsTime)) continue
    stations.push({ id: r.id as StationId, tempC: Math.round(r.tempC * 10) / 10, obsTime: r.obsTime })
  }
  return stations.length ? { fetchedAt: rec.fetchedAt, stations } : null
}

/**
 * 某個海拔的推估氣溫：取海拔最接近的測站讀數，依氣溫垂直遞減率換算。
 * 遞減率 0.6°C／100 公尺是大氣科學常用的平均值，實際依天氣變化，畫面一律標「推估」。
 */
export const LAPSE_C_PER_100M = 0.6

export function estimateTemp(elevation: number, temps: readonly StationTemp[]): { tempC: number; from: (typeof STATIONS)[number] } | null {
  let best: { tempC: number; from: (typeof STATIONS)[number] } | null = null
  let gap = Infinity
  for (const t of temps) {
    const st = STATIONS.find((s) => s.id === t.id)
    if (!st) continue
    const d = Math.abs(st.elevation - elevation)
    if (d < gap) {
      gap = d
      best = { tempC: t.tempC - ((elevation - st.elevation) / 100) * LAPSE_C_PER_100M, from: st }
    }
  }
  return best && { tempC: Math.round(best.tempC * 10) / 10, from: best.from }
}

/** 實測超過這麼久就不算「即時」（測站停報時不要一直顯示舊數字） */
export const STATION_STALE_MS = 3 * 60 * 60 * 1000

/**
 * 這一區自己測站的即時氣溫（使用者 2026/12/15：「單一氣溫 以該處氣象站為主」）。
 * 沒有資料、缺測、太舊都回 station＋null，不拿別的測站推算。
 */
export function parkStationTemp(park: string, temps: StationTemps | null, now = Date.now()) {
  const station = STATIONS.find((s) => s.park === park) ?? null
  if (!station) return null
  const t = temps?.stations.find((x) => x.id === station.id)
  const fresh = t && now - Date.parse(t.obsTime) <= STATION_STALE_MS ? t : null
  return { station, temp: fresh }
}
