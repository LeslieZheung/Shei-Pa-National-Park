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

/** 光暈顏色：晨＝冷霧青、正午＝淡暖白、暮＝暖金琥珀（線性內插） */
export function dayGlow(minutes: number) {
  const t = dayProgress(minutes)
  const cool = [150, 182, 186]
  const warm = [214, 160, 92]
  const mix = cool.map((c, i) => Math.round(c + (warm[i] - c) * t))
  return { a: `rgb(${mix.join(' ')} / 0.16)`, b: `rgb(${warm.join(' ')} / ${(0.04 + 0.12 * t).toFixed(2)})` }
}

