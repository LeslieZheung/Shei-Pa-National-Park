/** 全站動態參數：克制、平順，不用彈跳（規格：嚴禁過度彈跳的廉價動畫） */
export const EASE = [0.22, 1, 0.36, 1] as const

/** 換園區：0.8 秒（跟 index.css 的 --theme-duration 一致） */
export const PARK_TRANSITION = { duration: 0.8, ease: EASE }

/** 進場：淡入＋輕微上浮 */
export const RISE = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-10% 0px' },
  transition: { duration: 0.7, ease: EASE },
}

export const fmtInt = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 })
export const fmtKm = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 2 })
