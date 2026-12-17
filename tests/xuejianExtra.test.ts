/* 雪見補充名單（2026/12/17）：使用者給的物種，找得到雪見原文的都要在；每一種都有雪見出現的出處 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MORE_SPECIES } from '../src/data/moreSpecies.ts'
import { PARK_BY_ID } from '../src/data/sheipaData.ts'

const xj = PARK_BY_ID.xuejian
const names = [...xj.species.map((s) => s.name), ...(MORE_SPECIES.xuejian ?? []).map((m) => m.name)]
const XJ_PROOF = /xuejian-recreation-area|9823%E9%9B%AA|20200219141849/

test('使用者名單裡找得到雪見原文的物種都在雪見', () => {
  for (const n of ['盤古蟾蜍', '面天樹蛙', '褐樹蛙', '莫氏樹蛙', '斯文豪氏赤蛙', '短肢攀蜥', '臺灣草蜥', '山紅頭', '棕面鶯', '藍腹鷴', '臺灣紅榨槭', '臺灣赤楊', '臺灣櫸', '臺灣山茶'])
    assert.ok(names.includes(n), n)
  for (const part of ['斯氏攀蜥', '藪鳥', '深山竹雞']) assert.ok(names.some((n) => n.includes(part)), part)
})

test('新加的每一種都有雪見出現的原文；雪見物種不超過 40 種', () => {
  const added = ['bufo-bankorensis', 'kurixalus-idiootocus', 'buergeria-robusta', 'odorrana-swinhoana', 'diploderma-brevipes', 'swinhoe-japalura-xuejian', 'takydromus-formosanus', 'rufous-capped-babbler', 'steeres-liocichla-xuejian', 'rufous-faced-warbler', 'taiwan-hill-partridge', 'zelkova-serrata', 'acer-morrisonense', 'alnus-formosana']
  for (const id of added) {
    const s = xj.species.find((x) => x.id === id)
    assert.ok(s, id)
    assert.ok(s.sources.some((x) => XJ_PROOF.test(x.url) && x.quote), `${id} 沒有雪見的原文`)
    assert.ok(!s.layer, id)
  }
  for (const m of MORE_SPECIES.xuejian ?? []) assert.ok(m.sources.some((x) => XJ_PROOF.test(x.url) && x.quote), m.name)
  assert.ok(xj.species.length <= 40)
})
