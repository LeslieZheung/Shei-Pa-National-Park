/* 首頁的天光時刻（示意，不是實際日照）：時間 → 進度、光暈顏色 */

/** 06:30 晨霧 ～ 18:30 暮色 */
export const DAY_FROM = 6 * 60 + 30
export const DAY_TO = 18 * 60 + 30

export const DAY_PRESETS = [
  { label: '晨霧', minutes: DAY_FROM },
  { label: '正午', minutes: 12 * 60 },
  { label: '暮色', minutes: DAY_TO },
] as const

export function hhmm(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** 0（晨）～1（暮） */
export function dayProgress(minutes: number) {
  return Math.min(1, Math.max(0, (minutes - DAY_FROM) / (DAY_TO - DAY_FROM)))
}

/**
 * 漫射光的顏色（使用者 2026/12/15 給的色值，透明度再各加 0.10）：
 * 晨霧＝左側低角度的淡青灰、正午＝上方的暖白日光金、暮色＝右側的琥珀＋晚霞赭石。
 */
export const AMBIENT = {
  morning: 'rgba(143, 163, 176, 0.35)',
  noon: 'rgba(235, 224, 198, 0.55)',
  duskA: 'rgba(200, 109, 81, 0.28)',
  duskB: 'rgba(194, 151, 99, 0.32)',
} as const

/** 三團光的強弱（0～1）：晨→午→暮平順交接，任何時刻加起來都是 1 */
const NOON = 12 * 60

export function ambientWeights(minutes: number) {
  const m = Math.min(DAY_TO, Math.max(DAY_FROM, minutes))
  const morning = m < NOON ? (NOON - m) / (NOON - DAY_FROM) : 0
  const dusk = m > NOON ? (m - NOON) / (DAY_TO - NOON) : 0
  return { morning, noon: 1 - morning - dusk, dusk }
}
