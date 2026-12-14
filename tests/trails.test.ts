/* 步道篩選器資料：node --test */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PARK_IDS, PARKS } from '../src/data/sheipaData.ts'
import { DIFFICULTY_LABEL, TRAILS_DATA, trailsOf } from '../src/data/trailsData.ts'

test('步道：每個園區至少 4 條、id 不重複', () => {
  for (const id of PARK_IDS) assert.ok(trailsOf(id).length >= 4, id)
  const ids = TRAILS_DATA.map((t) => t.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('步道：剖面 10 個節點、數字合理', () => {
  for (const t of TRAILS_DATA) {
    assert.equal(t.elevationProfile.length, 10, t.id)
    for (const v of t.elevationProfile) assert.ok(Number.isFinite(v) && v > 500 && v < 4000, `${t.id} ${v}`)
    assert.ok(t.distanceKm > 0 && t.durationMinutes > 0, t.id)
    assert.ok(t.officialGrade === null || (t.officialGrade >= 0 && t.officialGrade <= 5), t.id)
    assert.ok(DIFFICULTY_LABEL[t.difficulty], t.id)
  }
})

test('步道：每條都有公部門出處', () => {
  const gov = /(spnp|nps|forest)\.gov\.tw/
  for (const t of TRAILS_DATA) {
    assert.ok(t.sources.length > 0, t.id)
    for (const s of t.sources) assert.match(new URL(s.url).host, gov, `${t.id} ${s.url}`)
  }
})

test('步道：公布海拔對齊（端點錨定的那幾條）', () => {
  const get = (id: string) => TRAILS_DATA.find((t) => t.id === id)!
  const range = (id: string) => [Math.min(...get(id).elevationProfile), Math.max(...get(id).elevationProfile)]
  assert.deepEqual(range('gw-zhenshan'), [1900, 2350])
  assert.deepEqual(range('gw-yunwu'), [2115, 2175])
  assert.equal(Math.max(...get('xj-dongxishui').elevationProfile), 2250)
  assert.equal(get('wl-xueshan-east').elevationProfile.includes(3201), true)
})

test('步道：抽屜詳細剖面對得到 sheipaData', () => {
  const all = Object.values(PARKS).flatMap((p) => p.trails.map((t) => t.id))
  for (const id of ['taoshan-waterfall', 'xueshan-east-peak', 'zhenshan', 'yunwu', 'dongxishui', 'beikeng']) assert.ok(all.includes(id), id)
})
