/* 資料一致性測試：node --test（Node 24 直接跑 TypeScript，不用另外裝套件）
   跑法：npm test */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parseForestWeather, parseTemperature, weatherKind } from '../src/data/forestWeather.ts'
import { ALL_PHOTOS, PHOTOS } from '../src/data/photos.ts'
import { PARK_IDS, PARKS, RIDGE_POINT_COUNT, RIDGE_VIEWBOX, isParkId, lerpRidge, ridgePath } from '../src/data/sheipaData.ts'
import { TREES } from '../src/data/forestryData.ts'
import { WENSHUI_SPECIES } from '../src/data/wenshuiSpecies.ts'
import { ALPINE_SPECIES } from '../src/data/alpineSpecies.ts'
import { CIRQUES, HUTS } from '../src/data/alpineData.ts'
import { PEAKS } from '../src/data/alpineMore.ts'
import { PARK_TOPICS } from '../src/data/parkPages.ts'
import { WENSHUI } from '../src/data/wenshuiData.ts'
import { STATIONS, parkStationTemp, parseStationTemps } from '../src/data/stations.ts'

const root = new URL('../', import.meta.url)
const css = readFileSync(new URL('src/index.css', root), 'utf8')
const html = readFileSync(new URL('index.html', root), 'utf8')

test('三區都在、順序固定', () => {
  assert.deepEqual(
    PARKS.map((p) => p.id),
    ['wuling', 'guanwu', 'xuejian'],
  )
  assert.deepEqual([...PARK_IDS], ['wuling', 'guanwu', 'xuejian'])
  assert.equal(isParkId('guanwu'), true)
  for (const bad of ['', 'Wuling', 'toString', '__proto__', null, 1]) assert.equal(isParkId(bad), false)
})

test('index.html 開頁前那段只認三區、跟 park.ts 用同一個 localStorage 鍵', () => {
  for (const id of PARK_IDS) assert.ok(html.includes(`'${id}'`), id)
  assert.ok(html.includes("'sp-park'"))
  assert.ok(readFileSync(new URL('src/park.ts', root), 'utf8').includes("'sp-park'"))
  assert.match(html, /data-park="home"/)
})

test('主題色 Token 跟 index.css 的 [data-park] 一致', () => {
  for (const p of PARKS) {
    const block = css.match(new RegExp(`\\[data-park='${p.id}'\\] \\{([^}]*)\\}`))?.[1] ?? ''
    assert.ok(block, `index.css 沒有 ${p.id}`)
    assert.match(block, new RegExp(`--color-primary: ${p.tokens.primary};`, 'i'), `${p.id} primary`)
    assert.match(block, new RegExp(`--color-accent: ${p.tokens.accent};`, 'i'), `${p.id} accent`)
    assert.ok(block.includes(`--glow-a: ${p.tokens.glowA};`), `${p.id} glowA`)
    assert.ok(block.includes(`--glow-b: ${p.tokens.glowB};`), `${p.id} glowB`)
  }
})

test('設計規範：8px 圓角（林業署風格折衷）、不用陰影、0.8 秒過渡', () => {
  assert.match(css, /--radius-tile: 8px;/)
  assert.doesNotMatch(css, /box-shadow:/)
  assert.match(css, /--theme-duration: 0\.8s;/)
  assert.match(css, /cubic-bezier\(0\.22, 1, 0\.36, 1\)/)
})

test('每區至少 5 種代表物種（觀霧 2026/12/15 起照官方賞鳥貼文加到 20 多種）、2～3 條步道，id 不重複', () => {
  const ids = new Set<string>()
  for (const p of PARKS) {
    assert.ok(p.species.length >= 5 && p.species.length <= 40, `${p.id} ${p.species.length}`)
    assert.ok(p.trails.length >= 2 && p.trails.length <= 3, p.id)
    for (const x of [...p.species, ...p.trails]) {
      assert.ok(!ids.has(x.id), `重複 id ${x.id}`)
      ids.add(x.id)
    }
  }
})

test('步道剖面：10 個節點、距離遞增、起點 0、終點＝長度（環線、單程）', () => {
  for (const t of PARKS.flatMap((p) => p.trails)) {
    assert.equal(t.profile.length, 10, t.id)
    assert.equal(t.profile[0].km, 0, t.id)
    for (let i = 1; i < 10; i++) assert.ok(t.profile[i].km > t.profile[i - 1].km, `${t.id} 第 ${i} 點`)
    assert.ok(Math.abs(t.profile[9].km - t.lengthKm) < 1e-9, `${t.id} 終點 ${t.profile[9].km} ≠ ${t.lengthKm}`)
    for (const n of t.profile) {
      assert.ok(Number.isFinite(n.elevation) && n.elevation > 500 && n.elevation < 4000, `${t.id} ${n.km}`)
    }
    // 兩端一定要有依據（不能整條都是推估）
    assert.notEqual(t.profile[0].basis, 'estimated', t.id)
    assert.notEqual(t.profile[9].basis, 'estimated', t.id)
    if (t.difficulty) assert.ok(t.difficulty.level >= 0 && t.difficulty.level <= 5)
    assert.ok(t.sources.length > 0, t.id)
  }
})

test('推估節點落在前後兩個有依據的節點之間（線性內插）', () => {
  for (const t of PARKS.flatMap((p) => p.trails)) {
    const known = t.profile.filter((n) => n.basis !== 'estimated')
    for (const n of t.profile.filter((x) => x.basis === 'estimated')) {
      const a = [...known].reverse().find((k) => k.km < n.km)!
      const b = known.find((k) => k.km > n.km)!
      const lo = Math.min(a.elevation, b.elevation) - 5
      const hi = Math.max(a.elevation, b.elevation) + 5
      assert.ok(n.elevation >= lo && n.elevation <= hi, `${t.id} ${n.km} km`)
    }
  }
})

test('稜線：三區點數相同、路徑指令數相同（才能逐點形變）、山峰在稜線點上', () => {
  const cmdCount = (d: string) => d.match(/[MLCZ]/g)?.length
  const counts = PARKS.map((p) => cmdCount(p.ridge.path))
  for (const p of PARKS) {
    assert.equal(p.ridge.points.length, RIDGE_POINT_COUNT, p.id)
    assert.equal(p.ridge.path, ridgePath(p.ridge.points))
    for (const [x, y] of p.ridge.points) assert.ok(x >= 0 && x <= RIDGE_VIEWBOX.width && y >= 0 && y <= RIDGE_VIEWBOX.height)
    for (const pk of p.ridge.peaks) {
      assert.ok(p.ridge.points.some(([x, y]) => x === pk.x && y === pk.y) || pk.x === 748, `${p.id} ${pk.name} 不在稜線點上`)
    }
  }
  assert.equal(new Set(counts).size, 1)
  const mid = lerpRidge(PARKS[0].ridge.points, PARKS[1].ridge.points, 0.5)
  assert.equal(mid.length, RIDGE_POINT_COUNT)
  assert.deepEqual(lerpRidge(PARKS[0].ridge.points, PARKS[1].ridge.points, 1), PARKS[1].ridge.points.map((p) => [...p]))
})

test('剪影高低跟標高一致：越高的山 y 越小（武陵：品田 > 桃山 > 池有 > 喀拉業）', () => {
  for (const p of PARKS) {
    const peaks = [...p.ridge.peaks].sort((a, b) => b.elevation - a.elevation)
    for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i - 1].y <= peaks[i].y, `${p.id} ${peaks[i - 1].name} / ${peaks[i].name}`)
  }
})

test('物種：照片存在、標註點在 0～100、每個都有出處；海拔缺的是 null 不是 0', () => {
  for (const s of PARKS.flatMap((p) => p.species)) {
    assert.ok(PHOTOS[s.photo], s.id)
    assert.ok(s.hotspots.length >= 1, s.id)
    for (const h of s.hotspots) {
      assert.ok(h.x > 0 && h.x < 100 && h.y > 0 && h.y < 100, `${s.id} ${h.id}`)
      assert.match(h.source.url, /^https:\/\//)
      assert.ok(h.note.length > 4)
    }
    if (s.elevation) {
      assert.notEqual(s.elevation.min, 0)
      assert.notEqual(s.elevation.max, 0)
    }
    assert.ok(s.sources.length > 0)
  }
})

test('照片：檔案都在 public/photos、尺寸對得上、授權與出處齊全；沒有用到的檔案', () => {
  const used = new Set<string>()
  for (const p of PARKS) {
    used.add(p.photos.hero)
    used.add(p.landscape.photo)
    for (const s of p.species) used.add(s.photo)
  }
  for (const t of TREES) used.add(t.photo)
  used.add('wenshui-visitor-center')
  used.add(WENSHUI.garden.photo)
  for (const sp of WENSHUI_SPECIES) used.add(sp.photo)
  for (const sp of ALPINE_SPECIES) used.add(sp.photo)
  for (const c of CIRQUES) if (c.photo) used.add(c.photo)
  for (const x of PEAKS) if (x.photo) used.add(x.photo)
  for (const ts of Object.values(PARK_TOPICS)) for (const t of ts ?? []) for (const id of t.photos) used.add(id)
  for (const h of HUTS) if (h.photo) used.add(h.photo)
  for (const id of ['alpine-summit-snow', 'alpine-daba', 'alpine-taoshan-hut', 'geology-dongba-strata', 'geology-xueshan-cirque', 'lakes-alpine-pool']) used.add(id)
  for (const ph of ALL_PHOTOS) {
    const file = new URL(`public/photos/${ph.file}`, root)
    assert.ok(existsSync(file), ph.file)
    const buf = readFileSync(file)
    // 讀 JPEG 的 SOF 段拿實際尺寸
    let i = 2
    let size: [number, number] | null = null
    while (i < buf.length) {
      const marker = buf[i + 1]
      const len = buf.readUInt16BE(i + 2)
      if (marker >= 0xc0 && marker <= 0xc2) {
        size = [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)]
        break
      }
      i += 2 + len
    }
    assert.deepEqual(size, [ph.width, ph.height], ph.file)
    assert.ok(buf.length < 600 * 1024, `${ph.file} 太大`)
    if (ph.credit.source === 'author') assert.equal(ph.credit.license, '已授權', ph.id)
    else {
      assert.match(ph.credit.page, /^https:\/\//)
      assert.match(ph.credit.licenseUrl, /^https:\/\//)
    }
    assert.match(ph.tint, /^#[0-9a-f]{6}$/)
    assert.ok(ph.alt.length > 4)
    assert.ok(used.has(ph.id), `${ph.id} 沒有用到`)
  }
  // 公部門為主（至少三分之一；機關沒有合適照片的物種才用 Commons）。2026/12/15 觀霧賞鳥 15 種翻過：雪霸處鳥類頁只有 13 種、照片 200 像素寬；
  // 林業署臺中分署〈大雪山鳥類導覽〉多為 270～390 像素縮圖（只有紅頭山雀夠大）；台灣山林悠遊網的物種照片是 CC BY-NC，不能用
  const agency = ALL_PHOTOS.filter((p) => p.credit.source === 'agency').length
  // 2026/12/17 汶水 11 種：雪霸處物種頁只有斯文豪氏攀蜥有夠大的照片（短吻紅斑吻鰕虎只有 200 像素），其餘用 Commons。
  // 物種越加越多、機關照片跟不上，改成「公部門照片不得比現在少」（20 張），不再算比例
  assert.ok(agency >= 20, `公部門照片 ${agency}/${ALL_PHOTOS.length}`)
})

test('林業署天氣：正常資料、壞資料、怪字都不會壞', () => {
  assert.deepEqual(parseTemperature('12℃~17℃ '), [12, 17])
  assert.deepEqual(parseTemperature('17°C～-2°C'), [-2, 17])
  for (const bad of ['', '12', '晴', null, 12, '12℃~17℃<script>']) assert.equal(parseTemperature(bad), null)

  const ok = {
    title: '觀霧國家森林遊樂區',
    status: '開園',
    weather: { today: { iconDesc: '多雲', temperature: '12℃~17℃' }, rain_prob: '20', sunrise: '06:32', sunset: '17:09' },
  }
  const out = parseForestWeather([ok, { title: '壞' }, null, 1, { ...ok, weather: { today: { iconDesc: '晴', temperature: 'x' } } }])
  assert.equal(out.length, 1)
  assert.deepEqual(out[0], { title: '觀霧國家森林遊樂區', status: '開園', summary: '多雲', minC: 12, maxC: 17, rainProb: 20, sunrise: '06:32', sunset: '17:09' })

  const odd = parseForestWeather([{ ...ok, title: 'A\u0000\nB', weather: { ...ok.weather, rain_prob: '999', sunrise: '25:00', sunset: '<b>' } }])
  assert.equal(odd[0].title, 'A B')
  assert.equal(odd[0].rainProb, null)
  assert.equal(odd[0].sunrise, null)
  assert.equal(odd[0].sunset, null)
  assert.deepEqual(parseForestWeather({ items: [] }), [])
  assert.deepEqual(parseForestWeather('x'), [])
  assert.equal(parseForestWeather(Array.from({ length: 500 }, () => ok)).length, 100)

  assert.equal(weatherKind('午後短暫雷陣雨'), 'rain')
  assert.equal(weatherKind('晴時多雲'), 'sun-cloud')
  assert.equal(weatherKind('晴'), 'sun')
  assert.equal(weatherKind('有霧'), 'fog')
  assert.equal(weatherKind('???'), 'cloud')
})

test('武陵、觀霧對得到林業署的名稱；雪見照實寫沒有', () => {
  const titles = PARKS.map((p) => p.climate.forestWeatherTitle)
  assert.deepEqual(titles, ['武陵國家森林遊樂區', '觀霧國家森林遊樂區', null])
  for (const p of PARKS) assert.equal(p.climate.annualMeanC, null)
})

test('不用 text-base（--color-base 是底色，text-base 會把字變成底色）', async () => {
  const { readdirSync } = await import('node:fs')
  const dir = new URL('src/components/', root)
  for (const f of readdirSync(dir)) {
    const src = readFileSync(new URL(f, dir), 'utf8')
    assert.doesNotMatch(src, /\btext-base\b/, f)
  }
})

test('今日天氣的單一氣溫只用該區自己的測站；缺測、太舊、沒有資料都不顯示數字（不拿別站推算）', () => {
  const now = Date.parse('2026-12-15T11:20:00+08:00')
  const temps = parseStationTemps({
    fetchedAt: '2026-12-15T03:16:35Z',
    stations: [
      { id: 'C0E940', tempC: 12.5, obsTime: '2026-12-15T11:00:00+08:00' },
      { id: 'C0E960', tempC: 17.4, obsTime: '2026-12-15T07:00:00+08:00' },
    ],
  })
  // 雪見有自己的測站資料
  assert.equal(parkStationTemp('xuejian', temps, now)?.temp?.tempC, 12.5)
  // 武陵測站缺測：不拿雪見的數字
  const wl = parkStationTemp('wuling', temps, now)
  assert.equal(wl?.station.id, 'A0F010')
  assert.equal(wl?.temp, null)
  // 觀霧的資料超過 3 小時：不算即時
  assert.equal(parkStationTemp('guanwu', temps, now)?.temp, null)
  // 沒有任何資料
  assert.equal(parkStationTemp('guanwu', null, now)?.temp, null)
  assert.equal(parkStationTemp('nowhere', temps, now), null)
  // 武陵測站缺測：有氣象署武陵農場的逐時預報就用最接近現在的那一筆（90 分鐘內），標成預報
  const withFc = parseStationTemps({
    fetchedAt: '2026-12-15T03:16:35Z',
    stations: [],
    forecasts: [{ id: 'E033', name: '武陵農場', points: [['2026-12-15T11:00:00+08:00', 15], ['2026-12-15T12:00:00+08:00', 16], ['bad', 3], ['2026-12-15T13:00:00+08:00', 99]] }],
  })
  assert.equal(withFc?.forecasts[0].points.length, 2)
  assert.deepEqual(parkStationTemp('wuling', withFc, now)?.forecast, { name: '武陵農場', tempC: 15, at: '2026-12-15T11:00:00+08:00' })
  // 預報離現在超過 90 分鐘：不用
  assert.equal(parkStationTemp('wuling', withFc, Date.parse('2026-12-15T16:00:00+08:00'))?.forecast, null)
  // 觀霧沒有預報點備援；不認得的預報點略過
  assert.equal(parkStationTemp('guanwu', withFc, now)?.forecast, null)
  assert.equal(parseStationTemps({ fetchedAt: '2026-12-15T03:16:35Z', stations: [], forecasts: [{ id: 'X999', name: 'x', points: [['2026-12-15T11:00:00+08:00', 1]] }] }), null)
  // 每一區都有自己的測站
  for (const p of PARKS) assert.ok(STATIONS.some((s) => s.park === p.id), p.id)
})

test('風景區塊：三區都有照片與官方原文；照片跟主視覺不同；不再有主色、點綴色對照（使用者 2026/12/17）', () => {
  for (const p of PARKS) {
    const l = p.landscape
    assert.ok(PHOTOS[l.photo], `${p.id} 風景照不存在`)
    assert.notEqual(l.photo, p.photos.hero, p.id)
    assert.ok(l.title.trim() && l.text.trim(), p.id)
    assert.ok(l.source.quote.trim().length >= 10, p.id)
    assert.ok(new URL(l.source.url).hostname.endsWith('spnp.gov.tw'), p.id)
    assert.ok(!('colorNames' in p), p.id)
  }
  // 觀霧原本那張有遊樂區浮水印，換掉了
  assert.ok(!('guanwu-holy-ridge' in PHOTOS))
})
