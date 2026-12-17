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

/** 高海拔區的三個自動氣象站（alpineData.ts 的 ALPINE_STATIONS） */
export const ALPINE_STATION_IDS = ['C0F0A0', 'C0F9Y0', 'C0F9Z0'] as const
export type AlpineStationId = (typeof ALPINE_STATION_IDS)[number]

/** rh＝相對濕度（%）、windMs＝平均風速、gustMs＝最大陣風（公尺／秒）、rainMm＝當日累積雨量；測站沒報就沒有 */
export type StationTemp = { id: StationId | AlpineStationId; tempC: number; obsTime: string; rh?: number; windMs?: number; gustMs?: number; rainMm?: number }
/** 氣象署育樂天氣預報（農場）的逐時溫度：測站缺測時的備援 */
export type FarmForecast = { id: FarmId; name: string; points: [string, number][] }
export type StationTemps = { fetchedAt: string; stations: StationTemp[]; forecasts: FarmForecast[] }

/** 各區測站缺測時改用哪一個氣象署預報點（目前只有武陵：武陵農場 E033，F-B0053-017） */
export const PARK_FORECAST = { wuling: { id: 'E033', name: '武陵農場' } } as const
export type FarmId = (typeof PARK_FORECAST)[keyof typeof PARK_FORECAST]['id']
const FARM_IDS = new Set<string>(Object.values(PARK_FORECAST).map((f) => f.id))
export const CWA_FARM_FORECAST = 'https://www.cwa.gov.tw/V8/C/L/Farm/Farm.html?PID=E033'

const IDS = new Set<string>([...STATIONS.map((s) => s.id), ...ALPINE_STATION_IDS])
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/

/** 驗證 weather-data 分支的 stations.json；不合格的那一筆略過，整份不像樣回 null */
export function parseStationTemps(json: unknown): StationTemps | null {
  if (!json || typeof json !== 'object') return null
  const rec = json as Record<string, unknown>
  if (typeof rec.fetchedAt !== 'string' || !ISO_RE.test(rec.fetchedAt) || !Array.isArray(rec.stations)) return null
  const stations: StationTemp[] = []
  for (const s of rec.stations.slice(0, 12)) {
    if (!s || typeof s !== 'object') continue
    const r = s as Record<string, unknown>
    if (typeof r.id !== 'string' || !IDS.has(r.id)) continue
    if (typeof r.tempC !== 'number' || !Number.isFinite(r.tempC) || r.tempC < -30 || r.tempC > 40) continue
    if (typeof r.obsTime !== 'string' || !ISO_RE.test(r.obsTime)) continue
    const row: StationTemp = { id: r.id as StationTemp['id'], tempC: Math.round(r.tempC * 10) / 10, obsTime: r.obsTime }
    const opt = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v * 10) / 10 : undefined)
    const rh = opt(r.rh, 0, 100)
    const windMs = opt(r.windMs, 0, 80)
    const gustMs = opt(r.gustMs, 0, 100)
    const rainMm = opt(r.rainMm, 0, 500)
    if (rh !== undefined) row.rh = rh
    if (windMs !== undefined) row.windMs = windMs
    if (gustMs !== undefined) row.gustMs = gustMs
    if (rainMm !== undefined) row.rainMm = rainMm
    stations.push(row)
  }
  const forecasts: FarmForecast[] = []
  for (const f of Array.isArray(rec.forecasts) ? rec.forecasts.slice(0, 5) : []) {
    if (!f || typeof f !== 'object') continue
    const r = f as Record<string, unknown>
    if (typeof r.id !== 'string' || !FARM_IDS.has(r.id) || typeof r.name !== 'string' || !Array.isArray(r.points)) continue
    const points = r.points
      .slice(0, 72)
      .filter((p): p is [string, number] => Array.isArray(p) && typeof p[0] === 'string' && ISO_RE.test(p[0]) && typeof p[1] === 'number' && Number.isFinite(p[1]) && p[1] > -30 && p[1] < 40)
    if (points.length) forecasts.push({ id: r.id as FarmId, name: r.name.slice(0, 20), points })
  }
  return stations.length || forecasts.length ? { fetchedAt: rec.fetchedAt, stations, forecasts } : null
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

/** 某一個測站的即時觀測（缺測、太舊＝null）；高海拔區三個測站用 */
export function freshStation(id: string, temps: StationTemps | null, now = Date.now()): StationTemp | null {
  const t = temps?.stations.find((x) => x.id === id)
  return t && now - Date.parse(t.obsTime) <= STATION_STALE_MS ? t : null
}

/**
 * 這一區自己測站的即時氣溫（使用者 2026/12/15：「單一氣溫 以該處氣象站為主」）。
 * 沒有資料、缺測、太舊都回 station＋null，不拿別的測站推算。
 */
export function parkStationTemp(park: string, temps: StationTemps | null, now = Date.now()) {
  const station = STATIONS.find((s) => s.park === park) ?? null
  if (!station) return null
  const t = temps?.stations.find((x) => x.id === station.id)
  const fresh = t && now - Date.parse(t.obsTime) <= STATION_STALE_MS ? t : null
  // 測站缺測：用氣象署這一區預報點「現在這個小時」的預報（前後 90 分鐘內最接近的那一筆），畫面標「預報」
  const target = Object.hasOwn(PARK_FORECAST, park) ? PARK_FORECAST[park as keyof typeof PARK_FORECAST] : null
  let forecast: { name: string; tempC: number; at: string } | null = null
  if (!fresh && target) {
    const f = temps?.forecasts.find((x) => x.id === target.id)
    let gap = 90 * 60 * 1000
    for (const [at, tempC] of f?.points ?? []) {
      const d = Math.abs(Date.parse(at) - now)
      if (d <= gap) {
        gap = d
        forecast = { name: target.name, tempC, at }
      }
    }
  }
  return { station, temp: fresh, forecast }
}
