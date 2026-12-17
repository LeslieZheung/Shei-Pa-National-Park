/* 武陵補充名單（2026/12/17）：使用者給的名單裡，找得到武陵原文的 7 種都要在，而且各有武陵的出處 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PARK_BY_ID } from '../src/data/sheipaData.ts'

const wl = PARK_BY_ID.wuling
const PROOF = /wuling-recreation-area|conservation-column\/1726|latest-news\/3719/

test('武陵補充的 7 種都在，而且都有武陵的原文', () => {
  const ids = ['pseudotsuga-wilsoniana', 'taiwania-cryptomerioides', 'juglans-cathayensis', 'acer-morrisonense-wuling', 'plumbeous-water-redstart', 'black-throated-bushtit-wuling', 'broad-tailed-swallowtail-wuling']
  for (const id of ids) {
    const s = wl.species.find((x) => x.id === id)
    assert.ok(s, id)
    assert.ok(s.sources.some((x) => PROOF.test(x.url) && x.quote), `${id} 沒有武陵的原文`)
  }
  assert.ok(wl.species.length <= 40)
})

test('寬尾鳳蝶在武陵照實寫：是營造棲地，近年只在太平山較易見到', () => {
  const s = wl.species.find((x) => x.id === 'broad-tailed-swallowtail-wuling')!
  assert.match(s.ecology, /太平山/)
  assert.match(s.ecology, /營造/)
})
