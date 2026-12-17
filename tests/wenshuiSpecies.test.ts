/* 汶水代表物種（2026/12/17）：使用者指定的物種都有、在汶水出現都有雪霸處的原文、照片與標註點正常 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PHOTOS } from '../src/data/photos.ts'
import { AREAS, findAnySpecies, WENSHUI_AREA } from '../src/data/speciesIndex.ts'
import { WENSHUI_MORE, WENSHUI_SPECIES } from '../src/data/wenshuiSpecies.ts'

const ALL_NAMES = [...WENSHUI_SPECIES.map((s) => s.name), ...WENSHUI_MORE.map((m) => m.name)]
/** 出處只收公部門與學術資料庫；中央社那則是雪管處說法的報導（雪霸處新聞沒列魚名），只准用在生態池的魚 */
const OK_HOST = /(^|\.)(gov\.tw|taieol\.tw|taicol\.tw)$/
const CNA = 'https://www.cna.com.tw/news/aloc/202605290193.aspx'

test('使用者要的物種都在（含原本汶水清單裡的）', () => {
  for (const n of ['大冠鷲', '鳳頭蒼鷹', '黑枕藍鶲', '纓口臺鰍', '中華花鰍', '臺灣鬚鱲', '短吻紅斑吻鰕虎', '樹鵲', '紅嘴黑鵯', '白頭翁', '大卷尾', '朱連雀', '黑翅螢', '臺灣窗螢', '黃緣螢', '斯文豪氏攀蜥'])
    assert.ok(ALL_NAMES.includes(n), n)
})

test('每一種在汶水出現都有雪霸處（或雪管處說法）的原文；出處網域只收公部門', () => {
  const wenshuiProof = /spnp\.gov\.tw|ws\.moi\.gov\.tw\/001\/Upload\/OldFile_SPNP|public-ws\.nps\.gov\.tw\/001\/upload\/oldfile_spnp/
  for (const s of [...WENSHUI_SPECIES, ...WENSHUI_MORE]) {
    const id = 'id' in s ? s.id : s.name
    const srcs = [...s.sources, ...('hotspots' in s ? s.hotspots.map((h) => h.source) : [])]
    assert.ok(srcs.some((x) => wenshuiProof.test(x.url) || x.url === CNA), `${id} 沒有汶水出現的出處`)
    for (const x of srcs) {
      if (x.url === CNA) assert.ok(['candidia-barbata', 'rhinogobius-rubromaculatus'].includes(id), id)
      else assert.ok(OK_HOST.test(new URL(x.url).hostname), `${id} ${x.url}`)
      if (!x.url.includes('taicol.tw')) assert.ok(x.quote && x.quote.length >= 4, `${id} 少原文 ${x.url}`)
    }
  }
})

test('照片、標註點、id 不重複；對照物種找得到', () => {
  const ids = new Set(AREAS.flatMap((a) => a.species.map((s) => s.id)))
  assert.equal(ids.size, AREAS.reduce((n, a) => n + a.species.length, 0), '物種 id 重複')
  for (const s of WENSHUI_SPECIES) {
    assert.ok(PHOTOS[s.photo], s.id)
    assert.ok(s.hotspots.length >= 2, s.id)
    for (const h of s.hotspots) assert.ok(h.x > 0 && h.x < 100 && h.y > 0 && h.y < 100, `${s.id} ${h.id}`)
    if (s.pairedWith) assert.ok(findAnySpecies(s.pairedWith.id), s.id)
    assert.equal(findAnySpecies(s.id)?.park.id, 'wenshui')
  }
  assert.equal(WENSHUI_AREA.species.length, WENSHUI_SPECIES.length)
  assert.equal(findAnySpecies('mikado-pheasant')?.park.id, 'guanwu')
  assert.equal(findAnySpecies(''), null)
})
