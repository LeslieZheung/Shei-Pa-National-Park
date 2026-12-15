/* 森林與林業記憶：每一句都要有官方原文（使用者 2026/12/15：以林業署、雪霸國家公園等官方資料為主） */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FORESTRY_THEMES, TREES, treesOf, type Fact } from '../src/data/forestryData.ts'
import { PHOTOS } from '../src/data/photos.ts'
import { OFFICIAL_FB_POSTS, PARKS } from '../src/data/sheipaData.ts'

const OK_HOST = /(^|\.)(gov\.tw|taicol\.tw|nmns\.edu\.tw)$/
const okSource = (url: string) => OFFICIAL_FB_POSTS.includes(url) || OK_HOST.test(new URL(url).hostname)

const factsOf = (t: (typeof TREES)[number]): Fact[] => [
  ...(t.elevation ? [t.elevation] : []),
  ...Object.values(t.where).filter((f): f is Fact => !!f),
  ...t.history,
  ...t.botany,
]

test('樹種：草稿的 8 種都在、id 不重複、每一區至少 3 種', () => {
  const names = TREES.map((t) => t.name)
  for (const n of ['紅檜', '臺灣扁柏', '柳杉', '巒大杉', '牛樟', '長尾尖葉櫧', '臺灣二葉松', '臺灣鐵杉']) assert.ok(names.includes(n), n)
  assert.equal(new Set(TREES.map((t) => t.id)).size, TREES.length)
  for (const p of PARKS) assert.ok(treesOf(p.id).length >= 3, p.id)
})

test('每一句事實都有官方出處與原文；列在哪一區就要有那一區的出處', () => {
  for (const t of TREES) {
    assert.ok(t.themes.length > 0 && t.themes.every((k) => k in FORESTRY_THEMES), t.id)
    for (const f of factsOf(t)) {
      assert.ok(okSource(f.source.url), `${t.id} ${f.source.url}`)
      assert.ok(f.source.quote.trim().length >= 4, `${t.id} 原文太短：${f.text}`)
      assert.ok(f.text.trim().length > 4, t.id)
    }
    for (const p of t.parks) assert.ok(t.where[p], `${t.id} 沒有 ${p} 的出處`)
    for (const p of Object.keys(t.where)) assert.ok(t.parks.includes(p as never), `${t.id} where 多了 ${p}`)
    assert.ok(t.history.length + t.botany.length > 0, t.id)
  }
})

test('查證後的修正不要被改回去（草稿與官方不符的地方）', () => {
  const by = (id: string) => TREES.find((t) => t.id === id)!
  // 長尾尖葉櫧不是特有種（TaiCOL）
  assert.equal(by('tree-long-tailed-chinkapin').origin, '原生')
  // 牛樟煉不出樟腦（科博館）
  const kane = factsOf(by('tree-stout-camphor')).map((f) => f.text).join()
  assert.match(kane, /煉不出樟腦/)
  assert.doesNotMatch(kane, /羽狀脈|樟腦香/)
  // 長條剝落是扁柏、不是紅檜
  assert.doesNotMatch(factsOf(by('tree-formosan-cypress')).map((f) => f.text).join(), /長條剝落/)
  assert.match(factsOf(by('tree-taiwan-hinoki')).map((f) => f.text).join(), /長條剝落/)
  // 柳杉是歸化種
  assert.equal(by('tree-japanese-cedar').origin, '歸化')
})

test('照片存在、標註點在 5～95%；跟代表物種共用的 speciesId 找得到', () => {
  for (const t of TREES) {
    assert.ok(PHOTOS[t.photo], t.id)
    for (const h of t.hotspots) {
      assert.ok(h.x >= 5 && h.x <= 95 && h.y >= 5 && h.y <= 95, `${t.id} ${h.id}`)
      assert.ok(okSource(h.source.url), `${t.id} ${h.id}`)
    }
    if (t.speciesId) assert.ok(PARKS.some((p) => p.species.some((s) => s.id === t.speciesId)), t.speciesId)
  }
})
