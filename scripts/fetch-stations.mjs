// GitHub Actions 每小時跑：向中央氣象署開放資料平臺抓三個測站的即時氣溫，寫成 stations.json。
// 授權碼只從環境變數 CWA_API_KEY 讀（GitHub Secret），不寫進任何檔案、不印出來。
// 用法：node scripts/fetch-stations.mjs <輸出資料夾>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const KEY = process.env.CWA_API_KEY
const OUT = process.argv[2] ?? 'out'
const IDS = ['A0F010', 'C0E940', 'C0E960']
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
    out.push({ id, tempC: Math.round(tempC * 10) / 10, obsTime: obsTime.replace(' ', 'T') })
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

if (!found.size) {
  console.log('三個測站都沒有讀到氣溫，不更新')
  process.exit(1)
}
mkdirSync(OUT, { recursive: true })
const data = { fetchedAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), stations: [...found.values()] }
writeFileSync(join(OUT, 'stations.json'), JSON.stringify(data, null, 2) + '\n')
console.log(`寫入 ${found.size} 個測站：${[...found.keys()].join('、')}`)
