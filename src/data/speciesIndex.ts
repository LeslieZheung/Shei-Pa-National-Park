/* 物種總索引：三個遊憩區＋汶水（2026/12/17 汶水也有代表物種卡）
   汶水的物種放在 wenshuiSpecies.ts；sheipaData 不反過來引用它，避免循環引用。 */
import { PARKS, type ParkId, type Species } from './sheipaData.ts'
import { WENSHUI_SPECIES } from './wenshuiSpecies.ts'
import { ALPINE_SPECIES } from './alpineSpecies.ts'

/** 代表物種區塊需要的：哪一區、名稱、英文、物種 */
export type SpeciesArea = { id: ParkId | 'wenshui' | 'alpine'; name: string; en: string; species: readonly Species[] }

export const WENSHUI_AREA: SpeciesArea = { id: 'wenshui', name: '汶水', en: 'Wenshui', species: WENSHUI_SPECIES }

/** 高海拔區（2026/12/17）：雪山、圈谷、翠池 */
export const ALPINE_AREA: SpeciesArea = { id: 'alpine', name: '高海拔區', en: 'Alpine', species: ALPINE_SPECIES }

export const AREAS: readonly SpeciesArea[] = [...PARKS, WENSHUI_AREA, ALPINE_AREA]

/** 用 id 找物種與它所在的區（三個遊憩區＋汶水）；找不到回 null */
export function findAnySpecies(id: string): { species: Species; park: SpeciesArea } | null {
  for (const park of AREAS) {
    const species = park.species.find((s) => s.id === id)
    if (species) return { species, park }
  }
  return null
}
