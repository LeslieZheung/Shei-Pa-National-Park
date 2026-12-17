// GitHub Actions 每小時跑：向中央氣象署開放資料平臺抓三個測站的即時氣溫，寫成 stations.json。
// 授權碼只從環境變數 CWA_API_KEY 讀（GitHub Secret），不寫進任何檔案、不印出來。
// 用法：node scripts/fetch-stations.mjs <輸出資料夾>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const KEY = process.env.CWA_API_KEY
const OUT = process.argv[2] ?? 'out'
// 前三個＝三個遊憩區；後三個＝高海拔區（雪山圈谷、桃山、雪山東峰，2026/12/17）
const IDS = ['A0F010', 'C0E940', 'C0E960', 'C0F0A0', 'C0F9Y0', 'C0F9Z0']
// 自動氣象站、局屬氣象站分在兩個資料集，兩個都問
const DATASETS = ['O-A0001-001', 'O-A0003-001']

if (!KEY) {
  console.log('沒有設定 CWA_API_KEY，跳過')
  process.exit(0)
}

/** 新版（records.Station）與舊版（records.location）格式都認得 */
function pick(json) {
  const out = []
  const list = json?.records?.Station ?? json?.records?.location ?? []
  for (const s of Array.isArray(list) ? list : []) {
    const id = s.StationId ?? s.stationId
    if (!IDS.includes(id)) continue
    let temp = s.WeatherElement?.AirTemperature
    if (temp === undefined && Array.isArray(s.weatherElement)) {
      temp = s.weatherElement.find((e) => e.elementName === 'TEMP')?.elementValue
    }
    const tempC = Number(temp)
    const obsTime = s.ObsTime?.DateTime ?? s.time?.obsTime
    // 中央氣象署用 -99 之類的值表示缺測
    if (!Number.isFinite(tempC) || tempC < -30 || tempC > 40 || typeof obsTime !== 'string') continue
    const row = { id, tempC: Math.round(tempC * 10) / 10, obsTime: obsTime.replace(' ', 'T') }
    // 高山天氣多帶幾項（新版格式才有；-99 之類的缺測值不放）
    const we = s.WeatherElement
    const num = (v, lo, hi) => {
      const n = Number(v)
      return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n * 10) / 10 : undefined
    }
    if (we && typeof we === 'object') {
      const extra = { rh: num(we.RelativeHumidity, 0, 100), windMs: num(we.WindSpeed, 0, 80), gustMs: num(we.GustInfo?.PeakGustSpeed, 0, 100), rainMm: num(we.Now?.Precipitation, 0, 500) }
      for (const [k, v] of Object.entries(extra)) if (v !== undefined) row[k] = v
    }
    out.push(row)
  }
  return out
}

const found = new Map()
for (const ds of DATASETS) {
  const url = `https://opendata.cwa.gov.tw/api/v1/rest/datastore/${ds}?StationId=${IDS.join(',')}`
  try {
    const res = await fetch(url, { headers: { Authorization: KEY }, signal: AbortSignal.timeout(30000) })
    if (!res.ok) {
      console.log(`${ds}：HTTP ${res.status}`)
      continue
    }
    for (const s of pick(await res.json())) if (!found.has(s.id)) found.set(s.id, s)
  } catch (e) {
    console.log(`${ds}：${e instanceof Error ? e.name : '讀取失敗'}`)
  }
}

// 測站缺測時的備援：氣象署「育樂天氣預報—農場」逐時溫度預報（F-B0053-017），武陵農場 E033。
// 只取溫度與時間（不放描述文字），最多 48 小時。
const FARM_DATASET = 'F-B0053-017'
const FARMS = { E033: '武陵農場' }
const forecasts = []
try {
  const res = await fetch(`https://opendata.cwa.gov.tw/fileapi/v1/opendataapi/${FARM_DATASET}?format=JSON`, { headers: { Authorization: KEY }, signal: AbortSignal.timeout(30000) })
  if (!res.ok) console.log(`${FARM_DATASET}：HTTP ${res.status}`)
  else {
    const j = await res.json()
    const list = j?.cwaopendata?.Dataset?.Locations?.Location
    for (const loc of Array.isArray(list) ? list : []) {
      const id = loc?.ParameterSet?.Parameter?.ParameterValue
      if (!Object.hasOwn(FARMS, id) || loc.LocationName !== FARMS[id]) continue
      const el = (Array.isArray(loc.WeatherElement) ? loc.WeatherElement : []).find((e) => e.ElementName === '溫度')
      const points = []
      for (const t of Array.isArray(el?.Time) ? el.Time : []) {
        const v = Number(t?.ElementValue?.Temperature)
        if (typeof t?.DataTime === 'string' && Number.isFinite(v) && v > -30 && v < 40) points.push([t.DataTime, v])
      }
      if (points.length) forecasts.push({ id, name: FARMS[id], issued: j.cwaopendata.Dataset.DatasetInfo?.IssueTime ?? null, points: points.slice(0, 48) })
    }
  }
} catch (e) {
  console.log(`${FARM_DATASET}：${e instanceof Error ? e.name : '讀取失敗'}`)
}

if (!found.size && !forecasts.length) {
  console.log('測站與預報都沒有讀到，不更新')
  process.exit(1)
}
mkdirSync(OUT, { recursive: true })
const data = { fetchedAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), stations: [...found.values()], forecasts }
writeFileSync(join(OUT, 'stations.json'), JSON.stringify(data, null, 2) + '\n')
console.log(`寫入 ${found.size} 個測站：${[...found.keys()].join('、')}；預報 ${forecasts.map((f) => `${f.name} ${f.points.length} 筆`).join('、') || '無'}`)
