/* 由資料推導出來、給畫面用的字與數字（測試也直接叫） */
import { fmtInt } from '../motion'
import type { Park, Species } from './sheipaData'

/** 微標籤用的海拔：WULING · ELEVATION 1,750M+ */
export function elevationKicker(park: Park) {
  const { min, max, text } = park.elevation
  const plus = text.includes('多') || max === null ? '+' : ''
  const range = max === null ? fmtInt.format(min ?? 0) : `${fmtInt.format(min ?? 0)}–${fmtInt.format(max)}`
  return `${park.en} · Elevation ${range}M${plus}`
}

/** 棲息海拔的文字；官方沒有就寫「官方未公布」 */
export function habitatText(s: Species) {
  const e = s.elevation
  if (!e || (e.min === null && e.max === null)) return '官方未公布'
  if (e.min !== null && e.max !== null) return `海拔 ${fmtInt.format(e.min)}～${fmtInt.format(e.max)} 公尺`
  if (e.min !== null) return `海拔 ${fmtInt.format(e.min)} 公尺以上`
  return `海拔 ${fmtInt.format(e.max as number)} 公尺以下`
}

/** 海拔高度計的刻度：從代表地點（遊客中心）往上到這一區最高的山峰 */
export function altimeterRange(park: Park) {
  const top = park.ridge.peaks.reduce((a, b) => (b.elevation > a.elevation ? b : a))
  return { low: park.elevation.landmark, high: { name: top.name, elevation: top.elevation } }
}
