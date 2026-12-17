/* 觀霧補充名單（2026/12/17）：使用者給的物種，找得到觀霧原文的都要在；文字卡也要有觀霧的出處 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MORE_SPECIES } from '../src/data/moreSpecies.ts'
import { PARK_BY_ID } from '../src/data/sheipaData.ts'
import { findAnySpecies } from '../src/data/speciesIndex.ts'

const gw = PARK_BY_ID.guanwu
const names = [...gw.species.map((s) => s.name), ...(MORE_SPECIES.guanwu ?? []).map((m) => m.name)]
const GW_PROOF = /guanwu-recreation-area|typ_id=0200004|conservation-column\/1719|latest-news\/(2512|2527|2857)|plant-resources\/412|facebook\.com/

test('使用者名單裡找得到觀霧原文的物種都在觀霧', () => {
  for (const n of ['紅檜', '黃胸藪眉', '白耳畫眉', '冠羽畫眉', '青背山雀', '棣慕華鳳仙花', '茶腹鳾', '黃山雀', '煤山雀', '松蘿', '臺灣瘤足蕨', '華中瘤足蕨', '縮羽金星蕨', '阿里山龍膽', '長萼瞿麥', '臺灣蝴蝶戲珠花', '假繡球', '刻脈冬青'])
    assert.ok(names.includes(n), n)
  assert.ok(names.some((n) => n.includes('帝雉')))
})

test('新加的每一種都有觀霧出現的原文；跨區對照找得到', () => {
  const added = ['eurasian-nuthatch', 'yellow-tit-guanwu', 'usnea', 'plagiogyria-euphlebia', 'amauropelta-beddomei', 'gentiana-arisanensis', 'dianthus-longicalyx', 'viburnum-plicatum-formosanum', 'viburnum-sympodiale', 'ilex-pedunculosa']
  for (const id of added) {
    const s = gw.species.find((x) => x.id === id)
    assert.ok(s, id)
    assert.ok(s.sources.some((x) => GW_PROOF.test(x.url) && x.quote), `${id} 沒有觀霧的原文`)
    assert.ok(!s.layer, `${id} 不在觀霧粉專〈觀霧賞鳥〉裡，不能標樹冠層`)
    if (s.pairedWith) assert.ok(findAnySpecies(s.pairedWith.id), id)
  }
  for (const m of MORE_SPECIES.guanwu ?? []) assert.ok(m.sources.some((x) => GW_PROOF.test(x.url) && x.quote), m.name)
})
