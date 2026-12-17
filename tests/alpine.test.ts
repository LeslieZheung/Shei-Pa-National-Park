/* 高海拔區（2026/12/17）：資料都有出處、圈谷剖面能平滑形變、標註不被稜線穿過、首頁位置圖 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ALPINE, ALPINE_CARE, ALPINE_STATIONS, CIRQUE_DEBATE, CIRQUE_STAGES, CIRQUES, CLIMATE, HUTS, ROUTES, type AlpineFact } from '../src/data/alpineData.ts'
import { ALPINE_MORE, ALPINE_SPECIES } from '../src/data/alpineSpecies.ts'
import { CQ_H, CQ_LABELS, CQ_W, CQ_X, FAR, FOG, labelBox, layerPath, layerY, MEDIUM, ROCK } from '../src/data/cirqueShapes.ts'
import { MAP_BOX, MAP_POINTS, mapPos } from '../src/data/parkMap.ts'
import { PHOTOS } from '../src/data/photos.ts'
import { findAnySpecies } from '../src/data/speciesIndex.ts'
import { ALPINE_STATION_IDS, parseStationTemps } from '../src/data/stations.ts'

const OFFICIAL = /(^|\.)(spnp\.gov\.tw|nps\.gov\.tw|forest\.gov\.tw|moi\.gov\.tw|hike\.taiwan\.gov\.tw|taicol\.tw|taieol\.tw|cwa\.gov\.tw)$/

function checkFact(f: AlpineFact, where: string) {
  assert.ok(f.text.trim().length > 4, `${where} 沒有文字`)
  assert.match(f.source.url, /^https:\/\//, where)
  assert.ok(OFFICIAL.test(new URL(f.source.url).hostname), `${where} 出處不是官方：${f.source.url}`)
  assert.ok((f.source.quote ?? f.source.note ?? '').trim().length >= 4, `${where} 沒有原文或說明`)
}

test('高海拔區：主視覺、氣候、三部曲、學界看法、保育提醒都有官方出處', () => {
  checkFact(ALPINE.intro, 'intro')
  checkFact(ALPINE.protect, 'protect')
  assert.equal(ALPINE.summit.value, 3886)
  assert.match(ALPINE.summit.source.quote ?? '', /3886公尺/)
  for (const c of CLIMATE) checkFact(c.fact, c.label)
  assert.deepEqual(CIRQUE_STAGES.map((s) => s.id), ['ice', 'retreat', 'today'])
  for (const s of CIRQUE_STAGES) for (const p of s.points) checkFact(p, s.title)
  assert.equal(CIRQUE_DEBATE.length, 2)
  for (const f of CIRQUE_DEBATE) checkFact(f, '學界看法')
  for (const f of ALPINE_CARE) checkFact(f, '保育提醒')
  // 氣候數字照原文
  const q = (label: string) => CLIMATE.find((c) => c.label === label)?.fact.source.quote ?? ''
  assert.ok(CLIMATE.some((c) => c.value === '−11.1' && (c.fact.source.quote ?? '').includes('零下11.1度')))
  assert.ok(CLIMATE.some((c) => (c.fact.source.quote ?? '').includes('31.6')))
  void q
})

test('三部曲：不寫沒有出處的冰期年份與冰層厚度數字', () => {
  const text = JSON.stringify({ CIRQUE_STAGES, src: readFileSync(new URL('../src/components/CirqueFormationSection.tsx', import.meta.url), 'utf8') })
  for (const bad of ['萬年前', '公尺厚', '米厚', '冰層厚']) assert.ok(!text.includes(bad), `不該出現「${bad}」`)
  assert.ok(text.includes('非單一地點實測剖面'), '要有概念剖面的註記')
})

test('圈谷剖面：每一層三段的路徑指令完全一樣（M＋8 組 C＋L＋L＋Z），才能平滑形變', () => {
  const shape = (d: string) => d.replace(/-?\d+(\.\d+)?/g, '#')
  for (const [name, L] of [['far', FAR], ['rock', ROCK], ['medium', MEDIUM], ['fog', FOG]] as const) {
    assert.equal(L.length, 3, name)
    const ds = L.map((ys) => {
      assert.equal(ys.length, CQ_X.length, name)
      for (const y of ys) assert.ok(y > 0 && y < CQ_H, `${name} y=${y}`)
      return layerPath(ys)
    })
    const s0 = shape(ds[0])
    assert.equal((ds[0].match(/C/g) ?? []).length, 8, name)
    assert.match(ds[0], /^M[^MLC]+( C[^MLCZ]+){8} L[^L]+ L[^L]+ Z$/, name)
    for (const d of ds) assert.equal(shape(d), s0, `${name} 三段指令不同`)
  }
  // 基岩越挖越深：谷底（x=600）冰期 → 消退 → 現今往下
  assert.ok(ROCK[0][4] < ROCK[1][4] && ROCK[1][4] < ROCK[2][4])
  // 冰期的冰在基岩上方（看得到）、現今的水域與植群貼著岩面
  for (let k = 1; k < 8; k++) assert.ok(MEDIUM[0][k] <= ROCK[0][k], `冰期 k=${k}`)
  // 遠景主稜在基岩後方、前景霧在最下面
  for (let s = 0; s < 3; s++) for (let k = 0; k < 9; k++) {
    if (k >= 2 && k <= 6) assert.ok(FAR[s][k] < ROCK[s][k], `遠景 s=${s} k=${k}`)
    assert.ok(FOG[s][k] >= 270, `霧 s=${s} k=${k} 要在下方`)
  }
})

test('圈谷剖面標註：2～3 個、在圖內、沒有任何稜線穿過文字', () => {
  for (let s = 0; s < 3; s++) {
    assert.ok(CQ_LABELS[s].length >= 2 && CQ_LABELS[s].length <= 3, `第 ${s + 1} 段`)
    for (const l of CQ_LABELS[s]) {
      const b = labelBox(l)
      assert.ok(b.x0 >= 0 && b.x1 <= CQ_W && b.y0 >= 0 && b.y1 <= CQ_H, `${l.text} 超出圖`)
      // 前景霧頂端完全透明、沒有描邊，不算線
      for (const [name, L] of [['far', FAR], ['rock', ROCK], ['medium', MEDIUM]] as const) {
        for (let x = b.x0; x <= b.x1; x += 2) {
          const y = layerY(L[s], x)
          assert.ok(y < b.y0 - 2 || y > b.y1 + 2, `${l.text} 被 ${name} 穿過（x=${x}）`)
        }
      }
    }
  }
})

test('高海拔物種：照片存在、標註點在照片內、至少一個出處；臺灣特有種照官方', () => {
  const ids = new Set<string>()
  for (const s of ALPINE_SPECIES) {
    assert.ok(!ids.has(s.id), `重複 ${s.id}`)
    ids.add(s.id)
    assert.ok(PHOTOS[s.photo], `${s.id} 照片 ${s.photo}`)
    assert.ok(s.hotspots.length >= 1, s.id)
    for (const h of s.hotspots) assert.ok(h.x > 0 && h.x < 100 && h.y > 0 && h.y < 100, `${s.id} ${h.id}`)
    assert.ok(s.sources.length > 0, s.id)
    for (const src of s.sources) assert.match(src.url, /^https:\/\//)
    assert.equal(findAnySpecies(s.id)?.park.id, 'alpine')
    if (s.pairedWith) assert.ok(findAnySpecies(s.pairedWith.id), `${s.id} 對照 ${s.pairedWith.id} 不存在`)
  }
  for (const m of ALPINE_MORE) assert.ok(m.sources.length > 0 && m.text.length > 4, m.name)
  // 玉山圓柏不是特有種（TaiCOL）；雪霸棉苔沒有出處，不出現在物種卡
  assert.equal(ALPINE_SPECIES.find((s) => s.id === 'alpine-juniper')?.endemic, undefined)
  assert.ok(!JSON.stringify({ ALPINE_SPECIES, ALPINE_MORE }).includes('棉苔'))
})

test('圈谷與路線：每個山名的標高都在原文裡', () => {
  for (const c of CIRQUES) {
    assert.match(c.source.url, /^https:\/\//)
    if (c.photo) assert.ok(PHOTOS[c.photo])
  }
  for (const r of ROUTES) {
    assert.ok(r.peaks.length > 0, r.slug)
    for (const p of r.peaks) {
      assert.ok(p.quote.includes(String(p.elevation)) || p.quote.includes(p.elevation.toLocaleString('en')), `${r.slug} ${p.name} ${p.elevation} 不在原文「${p.quote}」`)
      assert.ok(p.elevation > 2500 && p.elevation < 3900, `${p.name}`)
    }
  }
})

test('山屋：床位、海拔都是正整數且在原文；經緯度落在雪霸高山範圍', () => {
  assert.equal(HUTS.length, 12)
  const names = new Set(HUTS.map((h) => h.name))
  assert.equal(names.size, HUTS.length)
  for (const h of HUTS) {
    assert.ok(Number.isInteger(h.beds) && h.beds > 0, h.name)
    assert.ok(h.elevation > 2000 && h.elevation < 3700, h.name)
    // 床位是一站式服務網表格的數字欄，原文摘句是山屋說明（含海拔）
    assert.ok(h.quote.includes(`${h.elevation}M`), `${h.name} 原文沒有海拔`)
    assert.ok(h.lon > 121.18 && h.lon < 121.33 && h.lat > 24.31 && h.lat < 24.49, `${h.name} 經緯度`)
  }
  for (const r of ROUTES) for (const n of r.huts) assert.ok(names.has(n), `${r.slug} 的 ${n} 不在山屋表`)
})

test('高山測站：三個測站都在抓取清單；解析保留風速、陣風、濕度、雨量', () => {
  assert.deepEqual(ALPINE_STATIONS.map((s) => s.id).sort(), [...ALPINE_STATION_IDS].sort())
  const script = readFileSync(new URL('../scripts/fetch-stations.mjs', import.meta.url), 'utf8')
  for (const id of ALPINE_STATION_IDS) assert.ok(script.includes(`'${id}'`), `fetch-stations 沒有 ${id}`)
  const obsTime = '2026-12-17T10:00:00+08:00'
  const parsed = parseStationTemps({
    fetchedAt: obsTime,
    stations: [
      { id: 'C0F0A0', tempC: -2.3, obsTime, rh: 95, windMs: 8.1, gustMs: 14.2, rainMm: 0 },
      { id: 'C0F9Y0', tempC: 1.2, obsTime, rh: 'x', windMs: -3 },
      { id: 'C0F9Z0', tempC: 999, obsTime },
    ],
    forecasts: [],
  })
  const a = parsed?.stations.find((s) => s.id === 'C0F0A0')
  assert.deepEqual([a?.tempC, a?.rh, a?.windMs, a?.gustMs, a?.rainMm], [-2.3, 95, 8.1, 14.2, 0])
  const b = parsed?.stations.find((s) => s.id === 'C0F9Y0')
  assert.equal(b?.rh, undefined)
  assert.equal(b?.windMs, undefined)
  assert.equal(parsed?.stations.find((s) => s.id === 'C0F9Z0'), undefined, '超出範圍的氣溫不收')
})

test('首頁位置圖：五區都有、座標在圖內、出處是官方資料', () => {
  assert.deepEqual(MAP_POINTS.map((p) => p.id).sort(), ['alpine', 'guanwu', 'wenshui', 'wuling', 'xuejian'])
  for (const p of MAP_POINTS) {
    const { x, y } = mapPos(p.lon, p.lat)
    assert.ok(x > 3 && x < 97 && y > 3 && y < 97, `${p.name} 在邊上 (${x}, ${y})`)
    assert.ok(p.lon > MAP_BOX.lon0 && p.lat > MAP_BOX.lat0)
    assert.ok(/data\.gov\.tw|cwa\.gov\.tw/.test(p.source.url), p.name)
    assert.ok(p.source.quote.includes(String(p.lat).slice(0, 6)), `${p.name} 緯度不在資料內容`)
  }
  // 由西到東：汶水 → 雪見 → 觀霧 → 高海拔 → 武陵
  const order = [...MAP_POINTS].sort((a, b) => a.lon - b.lon).map((p) => p.id)
  assert.deepEqual(order, ['wenshui', 'xuejian', 'guanwu', 'alpine', 'wuling'])
})

test('網站名稱：雪霸山林誌（使用者 2026/12/17 改名）', () => {
  const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
  for (const f of ['index.html', 'src/App.tsx', 'src/components/SiteFooter.tsx']) {
    assert.ok(read(f).includes('雪霸山林誌'), `${f} 沒有新名稱`)
    assert.ok(!read(f).includes('雪霸三境'), `${f} 還有舊名稱`)
  }
})

test('分頁網址：#/alpine/<分頁> 解析與組回；頁內錨點、亂打的不理', async () => {
  const { ALPINE_PAGES, formatHash, parseHash } = await import('../src/data/routes.ts')
  assert.equal(ALPINE_PAGES[0].id, 'overview')
  assert.equal(new Set(ALPINE_PAGES.map((p) => p.id)).size, ALPINE_PAGES.length)
  for (const p of ALPINE_PAGES) {
    const r = { view: 'alpine' as const, page: p.id }
    assert.deepEqual(parseHash(formatHash(r)), r, p.id)
  }
  assert.deepEqual(parseHash('#/wuling'), { view: 'wuling', page: 'overview' })
  assert.deepEqual(parseHash('#/'), { view: 'home', page: 'overview' })
  assert.equal(formatHash({ view: 'home', page: 'overview' }), '#/')
  assert.deepEqual(parseHash('#/alpine/nope'), { view: 'alpine', page: 'overview' })
  for (const bad of ['', '#species', '#/toString', '#/__proto__', '#/alpine/weather/x', '#/Alpine', 'alpine']) assert.equal(parseHash(bad), null, bad)
})

test('高海拔物種分到植物、動物兩頁，每一種都有歸屬', async () => {
  const { alpinePageOf } = await import('../src/data/alpineSpecies.ts')
  const plants = ALPINE_SPECIES.filter((s) => alpinePageOf(s) === 'plants')
  const animals = ALPINE_SPECIES.filter((s) => alpinePageOf(s) === 'animals')
  assert.equal(plants.length + animals.length, ALPINE_SPECIES.length)
  assert.ok(plants.every((s) => s.kind === '植物'))
  assert.ok(plants.length >= 4 && animals.length >= 8)
})

test('新分頁資料（山岳、安全、植群、花期、調查、研究）：官方出處、原文、山的標高在原文裡', async () => {
  const M = await import('../src/data/alpineMore.ts')
  const host = /(^|\.)(spnp\.gov\.tw|nps\.gov\.tw|forest\.gov\.tw|moi\.gov\.tw|hike\.taiwan\.gov\.tw|taicol\.tw|taieol\.tw|cwa\.gov\.tw|nmns\.edu\.tw|tesri\.gov\.tw|tfri\.gov\.tw)$/
  const check = (f: { text: string; source: { url: string; quote?: string } }, where: string) => {
    assert.ok(f.text.trim().length > 4, where)
    assert.ok(host.test(new URL(f.source.url).hostname), `${where} 出處 ${f.source.url}`)
    assert.ok((f.source.quote ?? '').trim().length >= 4, `${where} 沒有原文`)
  }
  assert.ok(M.PEAKS.length >= 10)
  const names = new Set<string>()
  for (const p of M.PEAKS) {
    assert.ok(!names.has(p.name), `重複 ${p.name}`)
    names.add(p.name)
    assert.ok(p.elevation > 3000 && p.elevation < 3900, p.name)
    const e = String(p.elevation)
    const ec = `${e.slice(0, 1)},${e.slice(1)}`
    assert.ok(p.facts.some((f) => (f.source.quote ?? '').includes(e) || (f.source.quote ?? '').includes(ec)), `${p.name} 標高不在原文`)
    for (const f of p.facts) check(f, p.name)
  }
  // 桃山：路線頁資訊框寫 3133 是誤植，採介紹文的 3,325
  assert.equal(M.PEAKS.find((p) => p.name === '桃山')?.elevation, 3325)
  for (const g of [...M.SAFETY, ...M.GEOLOGY, ...M.WATER]) for (const f of g.facts) check(f, g.topic)
  for (const g of M.SURVEYS) for (const f of g.facts) check(f, g.group)
  for (const z of M.ZONES) for (const f of z.facts) check(f, z.name)
  for (const b of M.BLOOM) {
    assert.ok(b.months.length > 0 && b.months.every((m) => Number.isInteger(m) && m >= 1 && m <= 12), b.name)
    assert.ok((b.source.quote ?? '').length >= 4, b.name)
  }
  assert.ok(M.SAFETY.some((g) => g.facts.some((f) => f.text.includes('高山症'))))
})

test('遊憩區主題分頁：網址、出處都是官方網站、照片存在', async () => {
  const R = await import('../src/data/routes.ts')
  const P = await import('../src/data/parkPages.ts')
  const { PHOTOS } = await import('../src/data/photos.ts')
  assert.deepEqual(R.parseHash('#/xuejian/bats'), { view: 'xuejian', page: 'bats' })
  assert.deepEqual(R.parseHash('#/xuejian/nope'), { view: 'xuejian', page: 'overview' })
  assert.deepEqual(R.parseHash('#/xuejian'), { view: 'xuejian', page: 'overview' })
  assert.equal(R.formatHash({ view: 'xuejian', page: 'bats' }), '#/xuejian/bats')
  assert.equal(R.formatHash({ view: 'xuejian', page: 'overview' }), '#/xuejian')
  assert.equal(R.formatHash({ view: 'home', page: 'overview' }), '#/')
  const ok = /^https:\/\/([a-z0-9-]+\.)*(gov\.tw|nmns\.edu\.tw|tesri\.gov\.tw)\//
  for (const [park, ts] of Object.entries(P.PARK_TOPICS)) {
    const ids = new Set<string>()
    for (const t of ts ?? []) {
      assert.ok(/^[a-z]+$/.test(t.id) && t.id !== 'overview' && !ids.has(t.id), `${park} ${t.id}`)
      ids.add(t.id)
      assert.ok(t.facts.length >= 5, `${park}/${t.id} 內容太少`)
      for (const f of [...t.facts, ...t.stats]) {
        assert.match(f.source.url, ok, `${park}/${t.id} ${f.source.url}`)
        assert.ok((f.source.quote ?? '').length >= 4, `${park}/${t.id} 沒有原文`)
      }
      for (const id of t.photos) assert.ok(id in PHOTOS, id)
    }
  }
})
