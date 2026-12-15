/* 首頁四層山巒的座標（SVG viewBox 1440×560，y 越小越高）。
   標註規則（使用者 2026/12/15：絕對不可有線條穿過文字）：
   每個標註的字坐在錨點（波峰）高度之上、引線末端那一側；字所佔的範圍內，其他每一層的稜線都不能經過。
   tests/views.test.ts 用桌機與手機兩種字寬檢查。 */
import type { Point } from './data/sheipaData'
import type { ViewId } from './data/views'

export const W = 1440
export const H = 560
/** 錨點到字的水平短引線長度 */
export const LEADER = 34

export type Layer = {
  id: Exclude<ViewId, 'home'>
  ridge: readonly Point[]
  anchor: Point
  side: 'left' | 'right'
  /** 平常的山色：遠淡近深、帶一點暖 */
  tone: string
  /** 山頂的不透明度（往下漸淡成底色） */
  alpha: number
  /** 這一層前面那抹雲海的中心（沒有＝不畫） */
  fog: Point | null
}

/** 由遠到近（遠的先畫） */
export const LAYERS: readonly Layer[] = [
  {
    id: 'guanwu',
    ridge: [[0, 330], [220, 316], [420, 326], [620, 304], [820, 292], [1000, 266], [1080, 204], [1140, 146], [1180, 112], [1232, 152], [1300, 192], [1380, 214], [1440, 228]],
    anchor: [1180, 112],
    side: 'left',
    tone: '#a9b4b3',
    alpha: 0.62,
    fog: [980, 300],
  },
  {
    id: 'xuejian',
    ridge: [[0, 374], [180, 362], [380, 346], [520, 306], [620, 256], [700, 224], [760, 208], [822, 234], [900, 290], [1000, 330], [1120, 346], [1280, 352], [1440, 362]],
    anchor: [760, 208],
    side: 'left',
    tone: '#88958b',
    alpha: 0.68,
    fog: [300, 360],
  },
  {
    id: 'wuling',
    ridge: [[0, 402], [110, 400], [220, 372], [320, 330], [390, 306], [420, 298], [470, 314], [560, 352], [680, 390], [820, 404], [1000, 414], [1200, 410], [1440, 418]],
    anchor: [420, 298],
    side: 'left',
    tone: '#66726a',
    alpha: 0.74,
    fog: [1060, 430],
  },
  {
    id: 'wenshui',
    ridge: [[0, 486], [200, 484], [260, 478], [520, 478], [600, 488], [900, 492], [1100, 486], [1440, 490]],
    anchor: [520, 478],
    side: 'right',
    tone: '#59655d',
    alpha: 0.78,
    fog: null,
  },
]

/** Catmull-Rom → 三次貝茲：穿過每一個點的平滑稜線 */
export function smoothLine(pts: readonly Point[]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1]}`
  }
  return d
}

/** 某一層在 x 處的稜線高度（點與點之間直線內插） */
export function ridgeYAt(ridge: readonly Point[], x: number) {
  for (let i = 0; i < ridge.length - 1; i++) {
    const [x0, y0] = ridge[i]
    const [x1, y1] = ridge[i + 1]
    if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return ridge[ridge.length - 1][1]
}

/** 標註文字佔的方框（SVG 座標）：w、h 是字的寬高換成 SVG 單位 */
export function labelBox(l: Layer, w: number, h: number) {
  const [x, y] = l.anchor
  const x0 = l.side === 'left' ? x - LEADER - w : x + LEADER
  return { x0, x1: x0 + w, y0: y - h, y1: y }
}
