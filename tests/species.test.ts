/* 物種資料：對照物種、出處、標註點、海拔與保育等級（node --test） */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PHOTOS } from '../src/data/photos.ts'
import { BIRD_LAYERS, GUANWU_FB_BIRDS, OFFICIAL_FB_POSTS, PARKS, findSpecies } from '../src/data/sheipaData.ts'

const ALL = PARKS.flatMap((p) => p.species)
const OK_HOST = /(^|\.)(gov\.tw|taieol\.tw|taicol\.tw|ntu\.edu\.tw|sinica\.edu\.tw|nmns\.edu\.tw)$/
/** 例外：觀霧國家森林遊樂區官方臉書粉專（林業署經營）的〈觀霧賞鳥〉貼文，只收這一篇（使用者 2026/12/15） */
const okSource = (url: string) => OFFICIAL_FB_POSTS.includes(url) || OK_HOST.test(new URL(url).hostname)

test('對照物種都找得到、不是自己，而且雙向至少有一邊寫了說明', () => {
  let pairs = 0
  for (const s of ALL) {
    if (!s.pairedWith) continue
    pairs++
    const hit = findSpecies(s.pairedWith.id)
    assert.ok(hit, `${s.id} → ${s.pairedWith.id} 找不到`)
    assert.notEqual(hit.species.id, s.id)
    assert.ok(s.pairedWith.note.length >= 20, `${s.id} 對照說明太短`)
  }
  assert.ok(pairs >= 6, `對照只有 ${pairs} 組`)
  // 跨園區至少一組（櫻花鉤吻鮭↔觀霧山椒魚、藍腹鷴↔帝雉）
  const cross = ALL.filter((s) => s.pairedWith && findSpecies(s.pairedWith.id)?.park.id !== findSpecies(s.id)?.park.id)
  assert.ok(cross.length >= 2)
})

test('findSpecies：找不到回 null', () => {
  assert.equal(findSpecies(''), null)
  assert.equal(findSpecies('no-such-species'), null)
  assert.equal(findSpecies('mikado-pheasant')?.park.id, 'guanwu')
})

test('每種的出處都是公部門、TaiEOL、TaiCOL、中研院或臺大植物標本館，而且有引文', () => {
  for (const s of ALL) {
    assert.ok(s.sources.length >= 2, `${s.id} 出處太少`)
    for (const src of [...s.sources, ...s.hotspots.map((h) => h.source)]) {
      const host = new URL(src.url).hostname
      assert.ok(okSource(src.url), `${s.id} 出處不是公部門：${host}`)
      assert.equal(new URL(src.url).protocol, 'https:', `${s.id} ${src.url}`)
    }
  }
})

test('標註點在照片範圍內（5～95%）、id 不重複；照片都存在', () => {
  for (const s of ALL) {
    assert.ok(s.hotspots.length >= 1, s.id)
    assert.ok(PHOTOS[s.photo], `${s.id} 照片 ${s.photo}`)
    const ids = new Set<string>()
    for (const h of s.hotspots) {
      assert.ok(h.x >= 5 && h.x <= 95 && h.y >= 5 && h.y <= 95, `${s.id}/${h.id} (${h.x},${h.y})`)
      assert.ok(!ids.has(h.id), `${s.id} 標註點重複 ${h.id}`)
      ids.add(h.id)
    }
  }
})

test('海拔與保育等級合理（邊界）', () => {
  for (const s of ALL) {
    const e = s.elevation
    if (e) {
      if (e.min != null) assert.ok(e.min >= 0 && e.min < 4000, s.id)
      if (e.max != null) assert.ok(e.max > 0 && e.max <= 3952, s.id)
      if (e.min != null && e.max != null) assert.ok(e.min < e.max, s.id)
    }
    if (s.status.taiwan) assert.ok(['一級', '二級', '三級'].includes(s.status.taiwan), s.id)
  }
  // 2019 年 1 月 9 日起為一般類的兩種不能再標保育等級
  for (const id of ['formosan-macaque', 'reeves-muntjac']) assert.equal(findSpecies(id)?.species.status.taiwan, null, id)
  // 栗背林鴝在觀霧、三級（TaiCOL protected III）
  assert.equal(findSpecies('collared-bush-robin')?.park.id, 'guanwu')
  assert.equal(findSpecies('collared-bush-robin')?.species.status.taiwan, '三級')
  // 冠羽畫眉是三級，不是一般
  assert.equal(findSpecies('taiwan-yuhina')?.species.status.taiwan, '三級')
})

test('觀霧賞鳥（官方粉專 2025/12/08）列的 17 種都在觀霧，分層照貼文、出處引到那篇貼文', () => {
  const guanwu = PARKS.find((p) => p.id === 'guanwu')!
  const want: Record<string, string> = {
    五色鳥: '樹冠中上層', 白耳畫眉: '樹冠中上層', 青背山雀: '樹冠中上層', 紅頭山雀: '樹冠中上層', 冠羽畫眉: '樹冠中上層', 大赤啄木: '樹冠中上層', 灰喉山椒鳥: '樹冠中上層',
    臺灣噪眉: '地面及灌木草叢', 黃胸藪眉: '地面及灌木草叢', 臺灣竹雞: '地面及灌木草叢', 藍腹鷴: '地面及灌木草叢', 帝雉: '地面及灌木草叢', 白尾鴝: '地面及灌木草叢', 白氏地鶇: '地面及灌木草叢', 樹鵲: '地面及灌木草叢',
    大冠鷲: '高空飛羽', 林鵰: '高空飛羽',
  }
  for (const [name, layer] of Object.entries(want)) {
    const s = guanwu.species.find((x) => x.name.startsWith(name))
    assert.ok(s, `觀霧沒有 ${name}`)
    assert.equal(s.layer, layer, name)
    assert.equal(s.kind, '鳥類', name)
    assert.ok(s.sources.some((src) => src.url === GUANWU_FB_BIRDS && src.quote), `${name} 沒有引貼文`)
  }
  // 有分層的只會是鳥、而且只在觀霧（貼文只講觀霧）
  for (const p of PARKS) for (const s of p.species) if (s.layer) {
    assert.equal(p.id, 'guanwu', s.id)
    assert.ok((BIRD_LAYERS as readonly string[]).includes(s.layer), s.id)
  }
  assert.equal(guanwu.species.filter((s) => s.layer).length, 17)
})

test('雪見：使用者指定的 9 種都在雪見，每種都有寫到雪見的雪霸處出處（官網雪見頁或委託研究報告，帶原文）', () => {
  const xuejian = PARKS.find((p) => p.id === 'xuejian')!
  const want = ['白耳畫眉', '冠羽畫眉', '黃山雀', '藍腹鷴', '褐林鴞', '臺灣野山羊', '臺灣水鹿', '黃喉貂', '食蟹獴']
  const local = (u: string) => u.includes('xuejian-recreation-area') || /spnp\.gov\.tw\/001\/upload\/.+\.pdf$/.test(u)
  for (const name of want) {
    const s = xuejian.species.find((x) => x.name.startsWith(name))
    assert.ok(s, `雪見沒有 ${name}`)
    assert.ok(s.sources.some((src) => local(src.url) && src.quote), `${name} 沒有雪見的出處`)
  }
})
