/** 單調三次曲線（Fritsch–Carlson）：曲線不會超出相鄰兩點，剖面不會多出不存在的山頭 */
export function monotonePath(pts: { x: number; y: number }[]): string {
  const n = pts.length
  if (n < 2) return ''
  const dx: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1].x - pts[i].x)
    m.push((pts[i + 1].y - pts[i].y) / (dx[i] || 1))
  }
  const t: number[] = [m[0]]
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2)
  t.push(m[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
      continue
    }
    const a = t[i] / m[i]
    const b = t[i + 1] / m[i]
    const s = a * a + b * b
    if (s > 9) {
      const k = 3 / Math.sqrt(s)
      t[i] = k * a * m[i]
      t[i + 1] = k * b * m[i]
    }
  }
  const r = (v: number) => Math.round(v * 10) / 10
  let d = `M${r(pts[0].x)} ${r(pts[0].y)}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${r(pts[i].x + h)} ${r(pts[i].y + t[i] * h)} ${r(pts[i + 1].x - h)} ${r(pts[i + 1].y - t[i + 1] * h)} ${r(pts[i + 1].x)} ${r(pts[i + 1].y)}`
  }
  return d
}
