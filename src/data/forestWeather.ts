/* =========================================================================
   即時天氣：林業及自然保育署全球資訊網首頁「森林旅遊」小工具的資料
   -------------------------------------------------------------------------
   來源：https://www.forest.gov.tw/fapi/data_tourism.json?ca1=1（國家森林遊樂區）
   - 2026/12/14 確認：回應帶 Access-Control-Allow-Origin: *、Cache-Control max-age=3600，
     所以靜態網站可以直接在瀏覽器讀，每小時重抓一次就跟對方同步。
   - 這是林業署網站自己用的資料網址，不是公開文件化的 API：格式可能改變。
     任何一個欄位對不上就當作沒有資料（畫面不顯示天氣），不要讓頁面壞掉。
   - 只有武陵、觀霧在清單裡；雪見不屬於林業署，沒有資料。
   ========================================================================= */

export const FOREST_WEATHER_URL = 'https://www.forest.gov.tw/fapi/data_tourism.json?ca1=1'
export const FOREST_WEATHER_SOURCE = 'https://www.forest.gov.tw/'
/** 重抓間隔：1 小時（對方的快取時間也是 1 小時） */
export const FOREST_WEATHER_REFRESH_MS = 60 * 60 * 1000

export type ForestWeather = {
  /** 林業署資料裡的遊樂區名稱，例如「觀霧國家森林遊樂區」 */
  title: string
  /** 開園狀態，例如「開園」 */
  status: string | null
  /** 天氣描述，例如「多雲」 */
  summary: string
  minC: number
  maxC: number
  /** 降雨機率（%） */
  rainProb: number | null
  sunrise: string | null
  sunset: string | null
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

/** 外部資料一律當純文字：控制字元換空白、壓縮空白、限制長度 */
function text(v: unknown, max = 40): string | null {
  if (typeof v !== 'string') return null
  let s = ''
  for (const ch of v) {
    const code = ch.charCodeAt(0)
    s += code < 32 || code === 127 ? ' ' : ch
  }
  s = s.replace(/\s+/g, ' ').trim()
  return s ? s.slice(0, max) : null
}

/** 「12℃~17℃ 」→ [12, 17]；看不懂回 null */
export function parseTemperature(v: unknown): [number, number] | null {
  const s = text(v)
  if (!s) return null
  const m = s.match(/^(-?\d{1,2})\s*(?:℃|°C)?\s*[~～-]\s*(-?\d{1,2})\s*(?:℃|°C)?$/)
  if (!m) return null
  const a = Number(m[1])
  const b = Number(m[2])
  return a <= b ? [a, b] : [b, a]
}

/** 解析林業署的整包資料；每一筆都驗過，不合格的那一筆直接略過 */
export function parseForestWeather(json: unknown): ForestWeather[] {
  if (!Array.isArray(json)) return []
  const out: ForestWeather[] = []
  for (const item of json.slice(0, 100)) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const title = text(rec.title)
    const weather = rec.weather as Record<string, unknown> | undefined
    const today = weather?.today as Record<string, unknown> | undefined
    const temp = parseTemperature(today?.temperature)
    const summary = text(today?.iconDesc, 20)
    if (!title || !temp || !summary) continue
    const rain = text(weather?.rain_prob, 3)
    const rainProb = rain && /^\d{1,3}$/.test(rain) && Number(rain) <= 100 ? Number(rain) : null
    const sunrise = text(weather?.sunrise, 5)
    const sunset = text(weather?.sunset, 5)
    out.push({
      title,
      status: text(rec.status, 10),
      summary,
      minC: temp[0],
      maxC: temp[1],
      rainProb,
      sunrise: sunrise && TIME_RE.test(sunrise) ? sunrise : null,
      sunset: sunset && TIME_RE.test(sunset) ? sunset : null,
    })
  }
  return out
}

/** 天氣描述 → 圖示種類（看不懂的歸「多雲」） */
export function weatherKind(summary: string): 'sun' | 'sun-cloud' | 'cloud' | 'rain' | 'fog' {
  if (/雨/.test(summary)) return 'rain'
  if (/霧/.test(summary)) return 'fog'
  if (/晴/.test(summary) && /雲/.test(summary)) return 'sun-cloud'
  if (/晴/.test(summary)) return 'sun'
  return 'cloud'
}

export async function fetchForestWeather(signal?: AbortSignal): Promise<ForestWeather[]> {
  const res = await fetch(FOREST_WEATHER_URL, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!res.ok) throw new Error(`林業署天氣資料讀取失敗（HTTP ${res.status}）`)
  return parseForestWeather(await res.json())
}
