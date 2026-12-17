/* 各區「也記錄過」的物種：有官方原文證明在這一區出現，但找不到可用授權照片（只用機關照片或 Commons 的 CC BY／CC BY-SA），
   先以文字＋出處列出，不做代表物種卡。有照片之後再搬進代表物種。 */
import { TAIEOL, type Source, type Species } from './sheipaData.ts'
import type { SpeciesArea } from './speciesIndex.ts'
import { WENSHUI_MORE } from './wenshuiSpecies.ts'

export type MoreItem = { name: string; scientificName: string; kind: Species['kind']; text: string; sources: readonly Source[] }

const G = 'https://www.spnp.gov.tw/ch/mountaininfo/guanwu-recreation-area'

const GUANWU_MORE: readonly MoreItem[] = [
  {
    name: '臺灣瘤足蕨',
    scientificName: 'Plagiogyria glauca',
    kind: '植物',
    text: '雪霸處舉觀霧雲霧森林的蕨類時，第一個就是臺灣瘤足蕨。葉背白色，跟葉背、葉面同色的華中瘤足蕨不同。',
    sources: [
      { url: G, quote: '臺灣瘤足蕨、華中瘤足蕨與稀子蕨等' },
      { ...TAIEOL(36520), quote: '具小葉柄，葉背白色' },
    ],
  },
  {
    name: '煤山雀',
    scientificName: 'Periparus ater ptilosus',
    kind: '鳥類',
    text: '雪霸處列為觀霧較特殊或常見的鳥類之一。臺灣特有亞種，頭頂有黑色羽冠，常和其他鳥種組成混合鳥群，在中高海拔針葉林、混生林的上層活動。',
    sources: [
      { url: G, quote: '黃山雀、青背山雀、煤山雀' },
      { ...TAIEOL(249326), quote: '煤山雀在台灣為普遍的留鳥，也是台灣特有亞種' },
      { ...TAIEOL(249326), quote: '常和其它鳥種形成混合鳥群' },
    ],
  },
]

export const MORE_SPECIES: Partial<Record<SpeciesArea['id'], readonly MoreItem[]>> = {
  wenshui: WENSHUI_MORE,
  guanwu: GUANWU_MORE,
}
