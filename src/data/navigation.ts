/* Google 地圖導航（使用者 2026/12/17：四個園區介面加 Google Map 導航）
   目的地＝雪霸處官網各區頁面寫的遊客中心（觀霧為山椒魚生態中心）地址，地點名稱加地址一起查，
   2026/12/17 在 Google 地圖逐一開過，四個都落在正確地點。只開 Google 地圖的公開網址，不載入地圖程式、不送任何個人資料。 */
import type { ViewId } from './views.ts'

export type NavTarget = { place: string; address: string; source: { url: string; quote: string } }

const SP = 'https://www.spnp.gov.tw/ch/mountaininfo/'

/** 高海拔區沒有開車到得了的遊客中心，不做導航 */
export type NavView = Exclude<ViewId, 'home' | 'alpine'>

export const NAV: Readonly<Record<NavView, NavTarget>> = {
  wenshui: { place: '汶水遊客中心', address: '36443苗栗縣大湖鄉富興村水尾坪98號', source: { url: `${SP}wenshui-visitor-center`, quote: '36443苗栗縣大湖鄉富興村水尾坪98號' } },
  wuling: { place: '武陵遊客中心', address: '42495台中市和平區武陵路4號', source: { url: `${SP}wuling-recreation-area`, quote: '42495台中市和平區武陵路4號' } },
  xuejian: { place: '雪見遊客中心', address: '苗栗縣泰安鄉梅園村7鄰雪見10號', source: { url: `${SP}xuejian-recreation-area`, quote: '苗栗縣泰安鄉梅園村7鄰雪見10號' } },
  guanwu: { place: '觀霧山椒魚生態中心', address: '369苗栗縣泰安鄉梅園村觀霧1-1號', source: { url: `${SP}guanwu-recreation-area`, quote: '369苗栗縣泰安鄉梅園村觀霧1-1號' } },
}

/** 雪霸處「交通及步道開放狀況」：山區道路常因颱風、落石管制，出發前先看 */
export const ROAD_STATUS_URL = 'https://www.spnp.gov.tw/ch/trailopen/traffic-and-trail-opening-status'

/** Google 地圖的「規劃路線」網址（Maps URLs，官方公開格式；起點交給使用者的裝置決定） */
export function mapsDirUrl(t: NavTarget) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${t.place} ${t.address}`)}`
}
