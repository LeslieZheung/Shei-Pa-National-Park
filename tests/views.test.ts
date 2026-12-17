/* 首頁、汶水：畫面清單、主題色、汶水資料都要有官方出處 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { AMBIENT, ambientWeights, dayProgress, DAY_FROM, DAY_TO, hhmm } from '../src/daylight.ts'
import { LAYERS, labelBox, ridgeYAt, smoothLine, W } from '../src/layers.ts'
import { findSpecies, PARK_IDS } from '../src/data/sheipaData.ts'
import { DEFAULT_VIEW, isViewId, NAV_ITEMS, VIEW_IDS, VIEW_TOKENS } from '../src/data/views.ts'
import { PARK_SPAN, RESEARCH, researchJump, WENSHUI, type Fact } from '../src/data/wenshuiData.ts'

const root = new URL('../', import.meta.url)
const css = readFileSync(new URL('src/index.css', root), 'utf8')
const html = readFileSync(new URL('index.html', root), 'utf8')

test('導覽：首頁 → 汶水 → 武陵 → 雪見 → 觀霧 → 高山，預設首頁', () => {
  assert.deepEqual(NAV_ITEMS.map((x) => x.id), ['home', 'wenshui', 'wuling', 'xuejian', 'guanwu', 'alpine'])
  assert.equal(DEFAULT_VIEW, 'home')
  assert.deepEqual([...VIEW_IDS].sort(), ['home', 'wenshui', ...PARK_IDS, 'alpine'].sort())
  for (const bad of ['', 'Home', 'toString', '__proto__', null, 1]) assert.equal(isViewId(bad), false)
  for (const id of VIEW_IDS) assert.ok(html.includes(`'${id}'`), `index.html 開頁前沒有 ${id}`)
})

test('首頁、汶水主題色跟 index.css 一致；汶水＝湖水青（使用者 2026/12/15 選）', () => {
  for (const [id, t] of Object.entries(VIEW_TOKENS)) {
    const block = css.match(new RegExp(`\\[data-park='${id}'\\] \\{([^}]*)\\}`))?.[1] ?? ''
    assert.ok(block, `index.css 沒有 ${id}`)
    assert.match(block, new RegExp(`--color-primary: ${t.primary};`, 'i'))
    assert.match(block, new RegExp(`--color-accent: ${t.accent};`, 'i'))
    assert.ok(block.includes(`--glow-a: ${t.glowA};`))
    assert.ok(block.includes(`--glow-b: ${t.glowB};`))
  }
  assert.equal(VIEW_TOKENS.wenshui.primary, '#2e5560')
  // 首頁、汶水要寫在夜觀前面（夜觀的光暈才蓋得掉）
  assert.ok(css.indexOf("[data-park='wenshui']") < css.indexOf("[data-lens='night'] {"))
  assert.ok(css.indexOf("[data-park='alpine']") < css.indexOf("[data-lens='night'] {"))
})

function checkFact(f: Fact, where: string) {
  assert.ok(f.text.trim(), `${where} 沒有文字`)
  assert.ok(f.source.quote.trim().length >= 4, `${where} 沒有原文摘句`)
  const host = new URL(f.source.url).hostname
  assert.ok(host.endsWith('spnp.gov.tw') || host.endsWith('nps.gov.tw'), `${where} 出處不是雪霸處／國家公園署：${host}`)
}

test('汶水：每一個事實都有雪霸處出處與原文；海拔＝遊客中心頁的 241 公尺', () => {
  assert.equal(WENSHUI.elevation?.value, 241)
  assert.match(WENSHUI.elevation!.source.quote, /241公尺/)
  checkFact(WENSHUI.intro, 'intro')
  checkFact(WENSHUI.outside, 'outside')
  checkFact(WENSHUI.garden.lead, 'garden')
  for (const s of WENSHUI.garden.steps) checkFact(s.fact, s.title)
  checkFact(PARK_SPAN, 'PARK_SPAN')
  for (const f of WENSHUI.facts) checkFact(f.fact, f.label)
  // 數字跟原文對得上
  assert.ok(WENSHUI.garden.steps.some((s) => s.fact.source.quote.includes('近200種原生植物')))
  assert.ok(WENSHUI.facts.find((f) => f.label === '無障礙步道')?.fact.source.quote.includes('960公尺'))
})

test('汶水：範本裡查不到或與官方不符的說法沒有出現', () => {
  const all = JSON.stringify({ WENSHUI, RESEARCH })
  for (const bad of ['250', '16°C', '800m', '800 公尺', '衛星追蹤', '巢箱', 'RH', '藍鵲', '清水建築', '警戒', '隸慕華']) {
    assert.ok(!all.includes(bad), `不該出現「${bad}」`)
  }
})

test('獨立審查（2026/12/17）：首頁與汶水頁不再有兜不起來的說法', () => {
  const read = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')
  const text = JSON.stringify({ WENSHUI, RESEARCH }) + read('components/HomeView.tsx') + read('components/WenshuiView.tsx') + read('components/ResearchStrip.tsx')
  // 汶水在園區外：沒有「往上分成」三區；原文沒有「淺山丘陵」；960 公尺是整條無障礙步道，不是環湖一圈
  for (const bad of ['往上分成', '淺山丘陵', '沒有公布汶水的海拔', '環湖散步', '全程無障礙', '管理處在山腳', '在三個遊憩區做']) {
    assert.ok(!text.includes(bad), `不該出現「${bad}」`)
  }
})

test('研究：每個數字都有出處；連到的物種存在；三區各一項', () => {
  for (const r of RESEARCH) {
    assert.ok(r.metrics.length >= 2, r.id)
    for (const m of r.metrics) checkFact(m.fact, `${r.id} ${m.label}`)
    checkFact(r.summary, `${r.id} summary`)
    if (r.speciesId) {
      const hit = findSpecies(r.speciesId)
      assert.ok(hit, `${r.id} 物種 ${r.speciesId} 不存在`)
      if (r.where !== 'park') assert.equal(hit.park.id, r.where, `${r.id} 物種不在 ${r.where}`)
    }
  }
  // 2026/12/17 獨立審查：黑熊（武陵、觀霧、雪見都有紀錄）、山椒魚（全園區調查、跨三個國家公園）不掛在單一遊憩區
  assert.deepEqual(RESEARCH.filter((r) => r.where !== 'wenshui').map((r) => r.where), ['wuling', 'park', 'park'])
  assert.equal(researchJump(RESEARCH.find((r) => r.id === 'park-bear')!)?.label, '看臺灣黑熊')
})

test('天光時刻：06:30～18:30；三團光交接、總和 1；色值＝使用者給的再加 0.10 透明度', () => {
  assert.equal(hhmm(DAY_FROM), '06:30')
  assert.equal(hhmm(DAY_TO), '18:30')
  assert.equal(dayProgress(DAY_FROM - 60), 0)
  assert.equal(dayProgress(DAY_TO + 60), 1)
  assert.deepEqual(ambientWeights(DAY_FROM), { morning: 1, noon: 0, dusk: 0 })
  assert.deepEqual(ambientWeights(12 * 60), { morning: 0, noon: 1, dusk: 0 })
  assert.deepEqual(ambientWeights(DAY_TO), { morning: 0, noon: 0, dusk: 1 })
  for (let m = DAY_FROM; m <= DAY_TO; m += 15) {
    const w = ambientWeights(m)
    assert.ok(Math.abs(w.morning + w.noon + w.dusk - 1) < 1e-9)
  }
  assert.equal(AMBIENT.morning, 'rgba(143, 163, 176, 0.35)')
  assert.equal(AMBIENT.noon, 'rgba(235, 224, 198, 0.55)')
  assert.equal(AMBIENT.duskA, 'rgba(200, 109, 81, 0.28)')
  assert.equal(AMBIENT.duskB, 'rgba(194, 151, 99, 0.32)')
})

test('山巒：由遠到近 觀霧 → 雪見 → 武陵 → 汶水；越近越低、越深', () => {
  assert.deepEqual(LAYERS.map((l) => l.id), ['guanwu', 'xuejian', 'wuling', 'wenshui'])
  for (let i = 1; i < LAYERS.length; i++) {
    assert.ok(LAYERS[i].anchor[1] > LAYERS[i - 1].anchor[1], '近的波峰要比較低')
    assert.ok(LAYERS[i].alpha > LAYERS[i - 1].alpha, '近的山色要比較濃')
  }
  for (const l of LAYERS) {
    assert.equal(l.ridge[0][0], 0)
    assert.equal(l.ridge[l.ridge.length - 1][0], W)
    assert.match(smoothLine(l.ridge), /^M0 \d+( C[\d. ,-]+)+$/)
  }
})

test('山巒標註：沒有任何稜線穿過文字（桌機與手機兩種字寬，含 6 單位留白）', () => {
  // 字寬、字高換成 SVG 單位：桌機約 1216px 寬（1px≈1.18 單位）、手機 343px（1px≈4.2 單位）
  const sizes = {
    desktop: { w: 175, h: 46 },
    mobile: { w: 125, h: 80 },
  }
  const PAD = 6
  for (const [name, { w, h }] of Object.entries(sizes)) {
    for (const l of LAYERS) {
      const b = labelBox(l, w, h)
      assert.ok(b.x0 >= 0 && b.x1 <= W && b.y0 >= 0, `${name} ${l.id} 標註超出畫面`)
      for (const other of LAYERS) {
        for (let x = b.x0 - PAD; x <= b.x1 + PAD; x += 4) {
          const y = ridgeYAt(other.ridge, x)
          assert.ok(y > b.y1 || y < b.y0 - PAD, `${name}：${other.id} 的稜線在 x=${x} 穿過 ${l.id} 的字（y=${y.toFixed(0)}）`)
        }
      }
    }
  }
})

test('Google 地圖導航：四個區都有，地址＝雪霸處原文，網址是 Google 地圖公開格式', async () => {
  const { NAV, mapsDirUrl, ROAD_STATUS_URL } = await import('../src/data/navigation.ts')
  assert.deepEqual(Object.keys(NAV).sort(), ['guanwu', 'wenshui', 'wuling', 'xuejian'])
  for (const t of Object.values(NAV)) {
    assert.equal(t.source.quote, t.address)
    assert.ok(new URL(t.source.url).host.endsWith('spnp.gov.tw'))
    const u = new URL(mapsDirUrl(t))
    assert.equal(u.origin + u.pathname, 'https://www.google.com/maps/dir/')
    assert.equal(u.searchParams.get('api'), '1')
    assert.equal(u.searchParams.get('destination'), `${t.place} ${t.address}`)
    assert.equal(u.searchParams.get('origin'), null, '起點交給使用者的裝置，不帶任何位置')
  }
  assert.ok(ROAD_STATUS_URL.startsWith('https://www.spnp.gov.tw/'))
})
