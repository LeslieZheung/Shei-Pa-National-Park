/* 首頁、汶水：畫面清單、主題色、汶水資料都要有官方出處 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { dayGlow, dayProgress, DAY_FROM, DAY_TO, hhmm } from '../src/daylight.ts'
import { findSpecies, PARK_IDS } from '../src/data/sheipaData.ts'
import { DEFAULT_VIEW, isViewId, NAV_ITEMS, VIEW_IDS, VIEW_TOKENS } from '../src/data/views.ts'
import { PARK_SPAN, RESEARCH, WENSHUI, type Fact } from '../src/data/wenshuiData.ts'

const root = new URL('../', import.meta.url)
const css = readFileSync(new URL('src/index.css', root), 'utf8')
const html = readFileSync(new URL('index.html', root), 'utf8')

test('導覽：首頁 → 汶水 → 武陵 → 雪見 → 觀霧，預設首頁', () => {
  assert.deepEqual(NAV_ITEMS.map((x) => x.id), ['home', 'wenshui', 'wuling', 'xuejian', 'guanwu'])
  assert.equal(DEFAULT_VIEW, 'home')
  assert.deepEqual([...VIEW_IDS].sort(), ['home', 'wenshui', ...PARK_IDS].sort())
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
})

function checkFact(f: Fact, where: string) {
  assert.ok(f.text.trim(), `${where} 沒有文字`)
  assert.ok(f.source.quote.trim().length >= 4, `${where} 沒有原文摘句`)
  const host = new URL(f.source.url).hostname
  assert.ok(host.endsWith('spnp.gov.tw') || host.endsWith('nps.gov.tw'), `${where} 出處不是雪霸處／國家公園署：${host}`)
}

test('汶水：每一個事實都有雪霸處出處與原文；查不到的海拔留空', () => {
  assert.equal(WENSHUI.elevation, null)
  checkFact(WENSHUI.intro, 'intro')
  checkFact(WENSHUI.outside, 'outside')
  checkFact(WENSHUI.trail.fact, 'trail')
  checkFact(PARK_SPAN, 'PARK_SPAN')
  for (const f of WENSHUI.facts) checkFact(f.fact, f.label)
  for (const w of WENSHUI.wildlife) checkFact(w.fact, w.group)
  // 數字跟原文對得上
  assert.ok(WENSHUI.trail.fact.source.quote.includes('葫蘆形'))
  assert.equal(WENSHUI.trail.km, 0.96)
  assert.ok(WENSHUI.facts.find((f) => f.label === '無障礙步道')?.fact.source.quote.includes('960公尺'))
})

test('汶水：範本裡查不到或與官方不符的說法沒有出現', () => {
  const all = JSON.stringify({ WENSHUI, RESEARCH })
  for (const bad of ['250', '16°C', '800m', '800 公尺', '衛星追蹤', '巢箱', 'RH', '藍鵲', '清水建築', '警戒', '隸慕華']) {
    assert.ok(!all.includes(bad), `不該出現「${bad}」`)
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
      assert.equal(hit.park.id, r.where, `${r.id} 物種不在 ${r.where}`)
    }
  }
  assert.deepEqual(RESEARCH.filter((r) => r.where !== 'wenshui').map((r) => r.where).sort(), ['guanwu', 'wuling', 'xuejian'])
})

test('天光時刻：06:30～18:30、光暈在冷暖之間', () => {
  assert.equal(hhmm(DAY_FROM), '06:30')
  assert.equal(hhmm(DAY_TO), '18:30')
  assert.equal(dayProgress(DAY_FROM - 60), 0)
  assert.equal(dayProgress(DAY_TO + 60), 1)
  assert.notEqual(dayGlow(DAY_FROM).a, dayGlow(DAY_TO).a)
  assert.match(dayGlow(12 * 60).a, /^rgb\(\d+ \d+ \d+ \/ 0\.16\)$/)
})
