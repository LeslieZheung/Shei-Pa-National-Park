/* 冰斗圈谷形成三部曲的剖面形狀（使用者 2026/12/17 規格：四層半透明漸層剪影，跟首頁的層巒同一種畫法）
   - viewBox 1200×380；每一層都是 9 個點 → M＋8 組 C＋L＋L＋Z，三個階段只改 y，指令結構完全相同才能平滑形變。
   - 標註：小圓點錨點＋水平短引線，字放在兩條稜線之間的留白；tests/alpine.test.ts 檢查沒有任何稜線穿過字。
   概念示意：不是單一地點的實測剖面，沒有任何高度、冰厚的數字。 */

export const CQ_W = 1200
export const CQ_H = 380
/** 九個點的 x（每一層、每一段都一樣） */
export const CQ_X = [0, 150, 300, 450, 600, 750, 900, 1050, 1200] as const

export type Stage3 = readonly [readonly number[], readonly number[], readonly number[]]

/** 第 1 層：遠方主稜（三段相同，只做背景空間感） */
export const FAR: Stage3 = [
  [118, 84, 52, 34, 46, 66, 58, 92, 122],
  [118, 84, 52, 34, 46, 66, 58, 92, 122],
  [118, 84, 52, 34, 46, 66, 58, 92, 122],
]

/** 第 2 層：基岩圈谷。冰期＝略凹的谷地，越往後下挖越深，現今是碗狀冰斗、冰坎後方有岩盆 */
export const ROCK: Stage3 = [
  [96, 128, 196, 236, 248, 244, 232, 266, 300],
  [92, 126, 206, 262, 280, 270, 232, 270, 304],
  [90, 124, 210, 274, 302, 294, 228, 272, 306],
]

/** 第 3 層：介質。冰期＝厚重冰體；消退＝貼著基岩的碎石坡與冰磧；現今＝岩盆積水與貼地植群 */
export const MEDIUM: Stage3 = [
  [92, 118, 150, 176, 186, 192, 204, 262, 298],
  [88, 120, 198, 252, 274, 266, 230, 268, 303],
  [88, 120, 206, 266, 268, 268, 226, 270, 305],
]

/** 第 4 層：前景霧（三段相同），讓剖面消融在紙面；頂端完全透明，往下約 50 單位才變成紙色，不露硬切底邊 */
export const FOG: Stage3 = [
  [292, 288, 284, 286, 290, 286, 282, 288, 294],
  [292, 288, 284, 286, 290, 286, 282, 288, 294],
  [292, 288, 284, 286, 290, 286, 282, 288, 294],
]

const r = (v: number) => Math.round(v * 10) / 10

/** 9 個點 → Catmull-Rom 換成三次貝茲：固定 M＋8 組 C，再沿底邊 L、L、Z 封閉 */
export function layerPath(ys: readonly number[]): string {
  const p = CQ_X.map((x, i) => [x, ys[i]] as const)
  let d = `M${p[0][0]} ${r(p[0][1])}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[Math.min(p.length - 1, i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${p2[0]} ${r(p2[1])}`
  }
  return `${d} L${CQ_W} ${CQ_H} L0 ${CQ_H} Z`
}

/** 稜線在 x 的高度（跟 layerPath 同一條曲線，給測試檢查文字有沒有被穿過） */
export function layerY(ys: readonly number[], x: number): number {
  const i = Math.min(CQ_X.length - 2, Math.max(0, Math.floor(x / 150)))
  const p0 = [CQ_X[Math.max(0, i - 1)], ys[Math.max(0, i - 1)]]
  const p1 = [CQ_X[i], ys[i]]
  const p2 = [CQ_X[i + 1], ys[i + 1]]
  const p3 = [CQ_X[Math.min(8, i + 2)], ys[Math.min(8, i + 2)]]
  const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
  const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
  // x 方向是均勻的（控制點也落在 1/3、2/3），用二分找 t
  let lo = 0
  let hi = 1
  const bx = (t: number) => (1 - t) ** 3 * p1[0] + 3 * (1 - t) ** 2 * t * c1[0] + 3 * (1 - t) * t ** 2 * c2[0] + t ** 3 * p2[0]
  for (let k = 0; k < 30; k++) {
    const m = (lo + hi) / 2
    if (bx(m) < x) lo = m
    else hi = m
  }
  const t = (lo + hi) / 2
  return (1 - t) ** 3 * p1[1] + 3 * (1 - t) ** 2 * t * c1[1] + 3 * (1 - t) * t ** 2 * c2[1] + t ** 3 * p2[1]
}

/** 圖內標註：dot＝錨點，side＝字在錨點哪一側，字與錨點同高（水平短引線） */
export type CqLabel = { text: string; dot: readonly [number, number]; side: 'left' | 'right'; lead?: number }
export const CQ_LEADER = 30
export const CQ_FONT = 14

export const CQ_LABELS: readonly (readonly CqLabel[])[] = [
  [
    { text: '冰體下挖方向', dot: [600, 222], side: 'right' },
    { text: '厚重冰體', dot: [372, 196], side: 'right' },
  ],
  [
    { text: '裸露峭壁凍融風化', dot: [150, 116], side: 'right' },
    { text: '碎石與冰磧堆積', dot: [300, 194], side: 'right', lead: 46 },
  ],
  [
    { text: '高山水域', dot: [600, 284], side: 'right' },
    { text: '貼地植群', dot: [900, 222], side: 'right', lead: 64 },
  ],
]

/** 標註文字的範圍（給畫面與測試共用）；中文字寬約等於字級 */
export function labelBox(l: CqLabel) {
  const w = l.text.length * CQ_FONT
  const lead = l.lead ?? CQ_LEADER
  const x0 = l.side === 'right' ? l.dot[0] + lead + 6 : l.dot[0] - lead - 6 - w
  return { x0, x1: x0 + w, y0: l.dot[1] - CQ_FONT * 0.7, y1: l.dot[1] + CQ_FONT * 0.7 }
}
