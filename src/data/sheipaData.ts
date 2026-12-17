/* =========================================================================
   雪霸山林誌資料：武陵、觀霧、雪見三個遊憩區
   -------------------------------------------------------------------------
   查證日期：2026/12/14。原則：每一筆事實要有出處；查不到的留 null，不要補。
   - 官方三區頁（雪霸國家公園管理處）：
     W＝https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area
     G＝https://www.spnp.gov.tw/ch/mountaininfo/guanwu-recreation-area
     X＝https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area
   - 步道分級表：雪霸國家公園步道系統分級結果（表 6，難度 0～5，里程皆為來回）
   - 保育等級：TaiCOL 臺灣物種名錄（現行）；官網部分頁面仍寫舊等級，以 TaiCOL 為準
   - 年均溫：三區都沒有官方氣候平均值（中央氣象署的長期平均不含這三區），
     改為即時天氣：武陵、觀霧向林業及自然保育署抓（見 forestWeather.ts），雪見沒有來源
   - 步道剖面：官方只有少數節點的海拔，其餘節點依距離線性內插，basis 標 'estimated'，
     畫出來的坡度是示意，不是實測
   - 山稜線：依代表山形繪製的示意剪影，左右位置與高低比例不代表實際方位與地形
   ========================================================================= */

import type { PhotoId } from './photos'

/* ---------- 型別 ---------- */

export const PARK_IDS = ['wuling', 'guanwu', 'xuejian'] as const
export type ParkId = (typeof PARK_IDS)[number]

export function isParkId(value: unknown): value is ParkId {
  return typeof value === 'string' && (PARK_IDS as readonly string[]).includes(value)
}

/** 出處：網址＋原文摘句（摘句可省略） */
export type Source = { url: string; quote?: string; note?: string }

/** 主題色 Token：必須跟 src/index.css 的 [data-park='…'] 一致（測試會比對） */
export type ThemeTokens = {
  primary: string
  accent: string
  /** 環境光暈兩個顏色（含透明度） */
  glowA: string
  glowB: string
}

/** SVG 座標點 [x, y]，viewBox 為 RIDGE_VIEWBOX，y 越小越高 */
export type Point = readonly [number, number]

export type Peak = {
  name: string
  /** 標高（公尺） */
  elevation: number
  /** 剪影上的標註位置（ridge.points 的其中一點） */
  x: number
  y: number
  source: Source
}

export type Ridge = {
  /** 三區點數相同（RIDGE_POINT_COUNT），才能逐點形變 */
  points: readonly Point[]
  /** 由 points 產生的平滑封閉路徑（Catmull-Rom → 三次貝茲） */
  path: string
  peaks: readonly Peak[]
  description: string
}

/** 物種圖上的特徵標註點；x、y 是插畫上的百分比位置（0～100，左上為原點） */
export type Hotspot = {
  id: string
  x: number
  y: number
  /** 部位，例如「體側」「胸前」 */
  part: string
  /** 特徵說明 */
  note: string
  source: Source
}

/** 觀霧官方粉專〈觀霧賞鳥〉（2025/12/08）把常見鳥分成三層；順序照貼文 */
export const BIRD_LAYERS = ['樹冠中上層', '地面及灌木草叢', '高空飛羽'] as const
export type BirdLayer = (typeof BIRD_LAYERS)[number]

export type ConservationStatus = {
  /** 野生動物保育法保育等級：一級（瀕臨絕種）、二級（珍貴稀有）、三級（其他應予保育）；植物為 null */
  taiwan: '一級' | '二級' | '三級' | null
  /** IUCN 紅皮書等級 */
  iucn: string | null
  /** 臺灣紅皮書等級 */
  redListTw: string | null
  note?: string
}

export type Species = {
  id: string
  name: string
  scientificName: string
  /** 同義名、官網寫法不同時列在這裡 */
  synonyms?: readonly string[]
  kind: '魚類' | '鳥類' | '兩生類' | '爬行類' | '昆蟲' | '植物' | '哺乳類' | '地衣'
  status: ConservationStatus
  /** 棲息海拔（公尺）；官方沒有就留 null */
  elevation: { min: number | null; max: number | null; note?: string } | null
  /** 生態解說（依出處整理的正式書面語） */
  ecology: string
  /** 物種照片（photos.ts）；hotspots 的座標是這張照片上的位置 */
  photo: PhotoId
  hotspots: readonly Hotspot[]
  sources: readonly Source[]
  /** 臺灣特有（TaiCOL）；非特有就不填 */
  endemic?: '特有種' | '特有亞種'
  /** 跨園區或同園區的對照物種（id＝另一種的 id）；note 依兩種各自的出處寫 */
  pairedWith?: { id: string; note: string }
  /** 鳥類在哪一層最容易看到（觀霧官方粉專的分法）；貼文沒列的不填 */
  layer?: BirdLayer
}

/** 剖面節點的海拔依據 */
export type ElevationBasis =
  | 'official' // 官方或林保署、國家公園署公布的數字
  | 'derived' // 由官方敘述推得（例如官方海拔範圍的下限）
  | 'estimated' // 依距離線性內插的推估值

export type ProfileNode = {
  /** 距起點（公里） */
  km: number
  /** 海拔（公尺） */
  elevation: number
  basis: ElevationBasis
  /** 地點名稱（沒有名稱的內插點留空） */
  label?: string
}

export type Trail = {
  id: string
  name: string
  /** 剖面與長度所指的路線 */
  route: string
  lengthKm: number
  lengthScope: 'one-way' | 'round-trip' | 'loop'
  /** 雪霸國家公園步道分級表的難度（0～5）；沒有分級就是 null */
  difficulty: { level: number; scale: 5 } | null
  /** 預估時間：minutes 只在官方時間涵蓋整條路線時才填 */
  duration: { text: string; minutes: number | null }
  /** 固定 10 個節點，給剖面圖用 */
  profile: readonly ProfileNode[]
  /** 地形、坡度等補充（官方敘述） */
  note?: string
  sources: readonly Source[]
}

export type Park = {
  id: ParkId
  name: string
  fullName: string
  en: string
  keywords: readonly string[]
  tokens: ThemeTokens
  /** 主視覺照片（photos.ts） */
  photos: { hero: PhotoId }
  /** 風景：一張代表性的風景或溪谷照片＋一段官方原文改寫的說明 */
  landscape: { photo: PhotoId; title: string; text: string; source: Source & { quote: string } }
  /** 直排短句（主視覺角落） */
  verse: string
  /** 園區引言（依官方介紹改寫） */
  intro: { text: string; source: Source }
  /** 海拔：官方範圍（缺的留 null）＋一個代表地點（給海拔高度計用） */
  elevation: {
    min: number | null
    max: number | null
    text: string
    landmark: { name: string; elevation: number }
    sources: readonly Source[]
  }
  /** 氣候：沒有官方年均溫；即時天氣向林業署抓（forestWeatherTitle＝林業署資料裡的名稱） */
  climate: {
    annualMeanC: null
    forestWeatherTitle: string | null
    seasonal: { text: string; source: Source } | null
  }
  ridge: Ridge
  species: readonly Species[]
  trails: readonly Trail[]
}

/* ---------- 常用出處 ---------- */

const W = 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area'
const G = 'https://www.spnp.gov.tw/ch/mountaininfo/guanwu-recreation-area'
const X = 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area'
const GRADING =
  'https://recreation.forest.gov.tw/Files/News/File/20211007003_file_雪霸國家公園步道系統分級結果.pdf'
const GUANWU_LEAFLET =
  'https://recreation.forest.gov.tw/Files/Forest/RA/DM/0200004/觀霧_解說摺頁_1216 定稿-1.pdf'
const GF = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0200004'
const SPNP_NEWS = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/'
/** 雪霸生態專欄〈觀霧地區鳥類巢箱監測概況〉 */
const GW_NESTBOX = 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1719'
/** 雪霸處新聞〈齊心守護 淺談觀霧-外來種植物的衝擊與對策〉（2021） */
const GW_ALIEN = `${SPNP_NEWS}2512`
const GW_ILEX = 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/412'
/** 觀霧國家森林遊樂區官方臉書粉專（林業及自然保育署新竹分署經營）〈觀霧賞鳥〉，2025/12/08 */
export const GUANWU_FB_BIRDS = 'https://www.facebook.com/story.php?story_fbid=1155788530065679&id=100069036270782'
/** 雪霸國家公園官方臉書粉專〈臺灣第二大的貓頭鷹－褐林鴞〉，2023/08/04（使用者 2026/12/15 提供） */
export const SHEIPA_FB_OWL = 'https://www.facebook.com/SHEIPA.NP/posts/676271621193211/'
/** 收錄為出處的官方粉專貼文（其他臉書網址測試會擋） */
export const OFFICIAL_FB_POSTS: readonly string[] = [GUANWU_FB_BIRDS, SHEIPA_FB_OWL]
const sheipaFb = (quote: string): Source => ({ url: SHEIPA_FB_OWL, quote, note: '雪霸國家公園官方粉專（雪霸國家公園管理處，2023/08/04）' })
const NMNS_OWL = 'https://www.nmns.edu.tw/park_fhk/exhibitions/birds/Theme-000597/'
const nmnsOwl = (quote: string): Source => ({ url: NMNS_OWL, quote, note: '國立自然科學博物館 鳳凰谷鳥園生態園區〈褐林鴞〉' })
const gwBirds = (quote: string): Source => ({
  url: GUANWU_FB_BIRDS,
  quote,
  note: '觀霧國家森林遊樂區官方粉專〈觀霧賞鳥〉（林業及自然保育署，2025/12/08）',
})
const TFRI_CYPRESS =
  'https://ws.tfri.gov.tw/001/Upload/OldFile/files/06.105-18_%E8%87%BA%E7%81%A3%E6%AA%9C%E6%9C%A8%E4%B9%8B%E5%88%86%E5%B8%83%E8%88%87%E7%89%B9%E5%BE%B5%E6%AF%94%E8%BC%83_1797168401.pdf'
export const taicol = (name: string): Source => ({
  url: `https://api.taicol.tw/v2/taxon?scientific_name=${encodeURIComponent(name)}`,
  note: 'TaiCOL 臺灣物種名錄：保育等級、IUCN、臺灣紅皮書',
})

/* ---------- 山稜線 ---------- */

export const RIDGE_VIEWBOX = { width: 1440, height: 320 } as const
export const RIDGE_POINT_COUNT = 17

const round1 = (n: number) => Math.round(n * 10) / 10

/** 把稜線點轉成封閉的平滑路徑；點數相同的兩條路徑指令數也相同，可以直接形變 */
export function ridgePath(points: readonly Point[]): string {
  const { width, height } = RIDGE_VIEWBOX
  const p = points
  let d = `M0 ${height} L${p[0][0]} ${p[0][1]}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${round1(c1x)} ${round1(c1y)} ${round1(c2x)} ${round1(c2y)} ${p2[0]} ${p2[1]}`
  }
  return `${d} L${width} ${height} Z`
}

/** 兩組稜線點之間內插（t＝0～1），給 Framer Motion 逐格形變用 */
export function lerpRidge(from: readonly Point[], to: readonly Point[], t: number): Point[] {
  return from.map((a, i) => {
    const b = to[i] ?? a
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as const
  })
}

const WULING_RIDGE: readonly Point[] = [
  [0, 220], [90, 180], [170, 140], [240, 96], [300, 118], [380, 150], [460, 112], [540, 70], [610, 108],
  [690, 138], [780, 100], [860, 80], [930, 40], [990, 84], [1100, 128], [1260, 160], [1440, 186],
]
const GUANWU_RIDGE: readonly Point[] = [
  [0, 214], [130, 178], [250, 146], [350, 128], [450, 116], [610, 96], [660, 92], [690, 46], [716, 38],
  [780, 38], [806, 46], [836, 92], [920, 86], [960, 70], [1040, 112], [1240, 150], [1440, 188],
]
const XUEJIAN_RIDGE: readonly Point[] = [
  [0, 206], [90, 190], [180, 170], [270, 150], [360, 158], [450, 138], [540, 116], [630, 96], [720, 82],
  [810, 94], [900, 120], [990, 132], [1080, 112], [1170, 124], [1260, 148], [1350, 166], [1440, 180],
]

/* ---------- 步道剖面 ---------- */

type Anchor = { km: number; elevation?: number; basis?: Exclude<ElevationBasis, 'estimated'>; label?: string }

/**
 * 由「有海拔的節點」與「只有距離的節點」組出剖面：
 * 沒有海拔的節點依前後兩個有海拔的節點按距離線性內插（取整到 10 公尺），basis＝'estimated'。
 */
function profile(anchors: readonly Anchor[]): ProfileNode[] {
  const known = anchors.filter((a) => a.elevation !== undefined)
  return anchors.map((a) => {
    if (a.elevation !== undefined) {
      return { km: a.km, elevation: a.elevation, basis: a.basis ?? 'official', label: a.label }
    }
    const before = [...known].reverse().find((k) => k.km <= a.km) ?? known[0]
    const after = known.find((k) => k.km >= a.km) ?? known[known.length - 1]
    const span = after.km - before.km
    const t = span === 0 ? 0 : (a.km - before.km) / span
    const e = (before.elevation as number) + ((after.elevation as number) - (before.elevation as number)) * t
    return { km: a.km, elevation: Math.round(e / 10) * 10, basis: 'estimated' as const, label: a.label }
  })
}

/* ---------- 物種特徵標註點 ----------
   座標＝照片上的百分比位置（2026/12/14 在照片上加 10% 格線量的，鉤吻鮭、藍腹鷴、山椒魚、檫樹、黑熊、無尾葉鼻蝠是公部門照片）；換照片要重新量。
   特徵文字依出處改寫；只標照片上看得到的部位。 */

export const TAIEOL = (page: number, note?: string): Source => ({ url: `https://taieol.tw/pages/${page}`, note: note ?? 'TaiEOL 臺灣生命大百科' })

/** 雪霸處委託研究報告（PDF）；雪見官網沒寫到的物種，以這幾份報告的雪見調查紀錄為園區證據（2026/12/15 使用者要求找官方出處） */
const XJ_BIRDSONG_2009: Source = {
  url: 'https://www.spnp.gov.tw/001/upload/oldfile_spnp/resultreport/9823%E9%9B%AA%E9%9C%B8%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92%E9%B3%A5%E9%A1%9E%E9%B3%B4%E8%81%B2%E8%B3%87%E6%96%99%E5%BA%AB%E5%BB%BA%E7%BD%AE%E2%94%80%E9%9B%AA%E8%A6%8B%E5%9C%B0%E5%8D%80_m.pdf',
  note: '雪霸處委託計畫期末報告〈雪霸國家公園鳥類鳴聲資料庫建置─雪見地區〉（2009）',
}
const XJ_MAMMALS_2019: Source = {
  url: 'https://www.spnp.gov.tw/001/upload/oldfile_spnp/resultreport/20200219141849_%E3%80%8C%E9%9B%AA%E8%A6%8B%E5%9C%B0%E5%8D%80%28%E7%8B%A9%E7%8D%B5%E8%A9%A6%E8%BE%A6%E5%8D%80%29%E4%B8%AD%E5%A4%A7%E5%9E%8B%E5%93%BA%E4%B9%B3%E5%8B%95%E7%89%A9%E8%88%87%E9%9B%89%E7%A7%91%E9%B3%A5%E9%A1%9E%E6%97%8F%E7%BE%A4%E8%A9%95%E4%BC%B0%E8%AA%BF%E6%9F%A5%E3%80%8D%E6%88%90%E6%9E%9C%E5%A0%B1%E5%91%8A%E6%9B%B8.pdf',
  note: '雪霸處委託成果報告〈雪見地區（狩獵試辦區）中大型哺乳動物與雉科鳥類族群評估調查〉（2019）',
}
const XJ_MAMMALS_2021: Source = {
  url: 'https://www.spnp.gov.tw/001/upload/438/relfile/12583/260053/54086b76-d416-481b-8c01-9467f9c867bc.pdf',
  note: '雪霸處委託〈雪見地區中大型哺乳動物與雉科鳥類動態監測〉（2021）',
}
const spnpPage = (path: string, quote: string): Source => ({ url: `https://www.spnp.gov.tw/ch/florafauna/${path}`, quote })

export const HOTSPOTS = {
  salmon: [
    {
      id: 'parr-marks',
      x: 52,
      y: 66,
      part: '體側',
      note: '側線上有 8～12 個黑褐色橢圓橫斑（幼鮭斑），背部到側線之間散布 5～9 個青褐色卵圓斑。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/fish/1', quote: '8~12個黑褐色橢圓橫斑' },
    },
    {
      id: 'head',
      x: 36,
      y: 64,
      part: '頭部',
      note: '頭部裸露沒有鱗片；雄魚口裂較大，上下頜稍呈鉤形。',
      source: { url: 'https://fishdb.sinica.edu.tw/chi/species.php?id=382788', quote: '上下頜稍具鈎形', note: '中研院臺灣魚類資料庫' },
    },
  ],
  fishOwl: [
    {
      id: 'ear-tufts',
      x: 33,
      y: 27,
      part: '頭部',
      note: '頭部有明顯的角羽（耳羽簇）突出。',
      source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1648', quote: '頭部有明顯角羽突出', note: '雪霸生態專欄〈溪流梟雄 黃魚鴞〉' },
    },
    {
      id: 'underparts',
      x: 34,
      y: 50,
      part: '腹面',
      note: '全身大致深褐色，腹面黃褐色並帶粗黑縱紋。腳趾底部有突起的肉棘，便於抓住滑溜的魚。',
      source: TAIEOL(73524, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌）'),
    },
  ],
  pheasant: [
    {
      id: 'face',
      x: 47,
      y: 40,
      part: '頭部（雌鳥）',
      note: '雌鳥冠羽短、呈赤褐色，眼周紅色；雄鳥則是血紅色的肉冠與臉部裸皮、白色羽冠。',
      source: TAIEOL(73078, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，顏重威）'),
    },
    {
      id: 'back',
      x: 31,
      y: 62,
      part: '背羽（雌鳥）',
      note: '雌鳥每一片背羽都有黑色 V 字形斑，腹面黃褐色也帶 V 字形斑；雄鳥則是白色後頸、上背與一對特長的白色中央尾羽。',
      source: TAIEOL(73078, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，顏重威）'),
    },
  ],
  salamander: [
    {
      id: 'flank',
      x: 46,
      y: 47,
      part: '體側',
      note: '成體深褐色，體側有許多白斑；幼體乳白色、具外鰓，長大後顏色變深。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/461', quote: '具外鰓' },
    },
    {
      id: 'hind-limb',
      x: 71,
      y: 69,
      part: '後肢',
      note: '後肢多為四趾。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/461', quote: '後肢多為四趾' },
    },
  ],
  swallowtail: [
    {
      id: 'tail',
      x: 61,
      y: 84,
      part: '後翅尾突',
      note: '後翅有寬闊的尾狀突起，有兩條翅脈（M3 與 Cu2）貫穿。',
      source: TAIEOL(104301, 'TaiEOL 臺灣生命大百科（徐堉峰）'),
    },
    {
      id: 'white-patch',
      x: 68,
      y: 52,
      part: '後翅中室',
      note: '後翅中室及周圍有一片白斑。',
      source: TAIEOL(104301, 'TaiEOL 臺灣生命大百科（徐堉峰）'),
    },
    {
      id: 'lunules',
      x: 78,
      y: 41,
      part: '後翅外緣',
      note: '沿後翅外緣有一列紅色弦月紋。',
      source: TAIEOL(104301, 'TaiEOL 臺灣生命大百科（徐堉峰）'),
    },
  ],
  sassafras: [
    {
      id: 'flowers',
      x: 55,
      y: 47,
      part: '花',
      note: '早春開金黃色的花，開花之後才展開新葉；觀察重點還有三裂的葉片。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/449', quote: '金黃色的花開於早春' },
    },
  ],
  blackBear: [
    {
      id: 'chest',
      x: 55,
      y: 46,
      part: '胸前',
      note: '胸前有白色短毛構成的 V 字形斑，雪霸國家公園的解說稱為「月輪」，由兩片白色弧形大斑組成。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/536', quote: '二片白色弧形大斑' },
    },
    {
      id: 'muzzle',
      x: 52,
      y: 32,
      part: '吻部',
      note: '下顎前端有一小撮白色短毛；外耳殼圓而直立。',
      source: TAIEOL(75561, 'TaiEOL 臺灣生命大百科（鄭錫奇）'),
    },
    {
      id: 'paw',
      x: 34,
      y: 57,
      part: '四肢',
      note: '全身粗黑毛，四肢粗壯，爪彎而銳利。',
      source: TAIEOL(75561, 'TaiEOL 臺灣生命大百科（鄭錫奇）'),
    },
  ],
  blackEagle: [
    {
      id: 'cere',
      x: 45,
      y: 47,
      part: '嘴基',
      note: '蠟膜鮮黃色，眼暗褐色；雌雄同型。',
      source: TAIEOL(244402, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，林文宏）'),
    },
    {
      id: 'wing',
      x: 70,
      y: 27,
      part: '翼',
      note: '全身深褐色。',
      source: TAIEOL(244402, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，林文宏）'),
    },
    {
      id: 'tail',
      x: 60,
      y: 65,
      part: '尾羽',
      note: '尾羽黑褐色，約有 8 道不明顯的淡色橫紋；腳覆羽毛、呈黃色。',
      source: TAIEOL(244402, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，林文宏）'),
    },
  ],
  leafNosedBat: [
    {
      id: 'nose-leaf',
      x: 51,
      y: 91,
      part: '鼻葉',
      note: '鼻葉特化，分成上、中、下鼻葉，下鼻葉兩側各有一片側鼻葉。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/484', note: '雪霸國家公園管理處；TaiEOL（taieol.tw/pages/75574）同' },
    },
    {
      id: 'ear',
      x: 60,
      y: 78,
      part: '耳殼',
      note: '耳殼半透明、呈漏斗狀，耳珠高度約為耳殼的一半。',
      source: TAIEOL(75574, 'TaiEOL 臺灣生命大百科（鄭錫奇）'),
    },
    {
      id: 'wing',
      x: 37,
      y: 60,
      part: '體毛與飛膜',
      note: '體毛灰黑、飛膜淡褐；尾巴萎縮，並非真的沒有尾巴。棲息於人工或天然的隧道、洞穴。',
      source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/484', quote: '棲息於人工或天然之隧道或洞穴中' },
    },
  ],
  /* ---- 2026/12/14 第二批：座標在照片上加 10% 格線量的 ---- */
  mandarin: [
    { id: 'sail', x: 19, y: 54, part: '帆羽（雄鳥）', note: '雄鳥背上有一對栗黃色、扇狀直立的帆羽。', source: { ...TAIEOL(72596), quote: '栗黃色的扇狀直立帆羽' } },
    { id: 'bill', x: 46, y: 38, part: '喙（雄鳥）', note: '雄鳥喙紅色、喙甲白色；雌鳥眼周有白色眼圈。', source: { ...TAIEOL(72596), quote: '喙紅色，喙甲白色' } },
  ],
  whistlingThrush: [
    {
      id: 'plumage',
      x: 44,
      y: 46,
      part: '羽色',
      note: '全身深藍色，在陽光下反射出藍紫色的光澤。',
      source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1687', quote: '反射出藍紫色的光澤' },
    },
    { id: 'breast', x: 51, y: 33, part: '喉與胸', note: '黑色的羽毛邊緣是閃光藍色，呈鱗片狀；雌雄同型。', source: { ...TAIEOL(73498), quote: '各羽羽緣為閃光藍色，呈鱗片狀' } },
  ],
  macaque: [
    { id: 'face', x: 34, y: 43, part: '臉部', note: '頭圓、臉扁，額頭裸出。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/527', quote: '頭圓、臉扁、額裸出' } },
    { id: 'coat', x: 40, y: 63, part: '體毛', note: '毛色隨季節變化，夏季呈橄欖綠色；尾巴末端黑色。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/527', quote: '夏季則呈橄欖綠色' } },
  ],
  pine: [
    { id: 'needles', x: 30, y: 30, part: '針葉', note: '2 針一束，長 8～11 公分。', source: { ...TAIEOL(219439), quote: '2 針一束，長 8~11 公分' } },
    { id: 'cone', x: 67, y: 58, part: '毬果', note: '卵形、近無柄，成熟時黑褐色。', source: { ...TAIEOL(219439), quote: '成熟時黑褐色' } },
  ],
  mikado: [
    { id: 'face', x: 24, y: 43, part: '臉部', note: '眼周裸露鮮紅色，雌雄都有。', source: { ...TAIEOL(73091), quote: '眼周裸露鮮紅色' } },
    {
      id: 'plumage',
      x: 40,
      y: 57,
      part: '羽色（雄鳥）',
      note: '雄鳥羽毛帶藍黑色金屬光澤；雌鳥為褐色。',
      source: { url: 'https://kgonline-en.forest.gov.tw/caution/index.php?parent_id=234', quote: '雄鳥有藍黑色金屬光澤的羽毛', note: '林業及自然保育署' },
    },
    { id: 'tail', x: 75, y: 62, part: '尾羽（雄鳥）', note: '尾羽很長，有 15 條白色橫紋。', source: { ...TAIEOL(73091), quote: '尾羽甚長，有15條白色橫紋' } },
  ],
  yuhina: [
    { id: 'crest', x: 57, y: 53, part: '冠羽', note: '頭上羽毛豎起成冠羽，冠羽前半栗褐色。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/10', quote: '頭上羽毛豎起呈冠羽狀' } },
    {
      id: 'throat',
      x: 58,
      y: 60,
      part: '喉側',
      note: '一條黑色弧線由下喙基部往後延伸。',
      source: { url: 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0200004', quote: '有一條黑色弧線由下喙基部' },
    },
  ],
  bushRobin: [
    { id: 'brow', x: 52, y: 19, part: '眉紋（雄鳥）', note: '雄鳥頭、後頸和喉黑色，有細長的白色眉紋。', source: { ...TAIEOL(73281), quote: '雄鳥頭部、後頸和喉黑色，眉紋細長白色' } },
    { id: 'collar', x: 45, y: 35, part: '橙紅寬帶（雄鳥）', note: '從上背經頸側、肩羽到上胸有一道橙紅色寬帶；雌鳥沒有這道帶。', source: { ...TAIEOL(73281), quote: '上背經頸及肩羽至上胸有一橙紅色寬帶' } },
    { id: 'back', x: 63, y: 42, part: '背部', note: '體背石板黑色，翼暗褐色。', source: { ...TAIEOL(73281), quote: '體背石板黑色' } },
  ],
  // 2026/12/15 觀霧賞鳥（官方粉專）新增；座標在照片加 10% 格線量的
  barbet: [
    { id: 'lores', x: 53, y: 17, part: '前額與眼先', note: '前額金黃色、眼先紅色，眼睛上方有黑色眉線；雌雄外形相同。', source: { ...TAIEOL(73518), quote: '前額金黃色，眼先紅色，眼睛上方有黑色眉線' } },
    { id: 'blue', x: 66, y: 25, part: '頭頂與耳羽', note: '頭頂由黃轉成天藍色，耳羽與頸部上方天藍色。', source: { ...TAIEOL(73518), quote: '頭頂由黃色逐漸轉成天藍色，耳羽及頸部上方天藍色' } },
    { id: 'throat', x: 55, y: 30, part: '喉與胸前紅斑', note: '下頦與喉部上方金黃色，胸部上方有一塊紅斑。', source: { ...TAIEOL(73518), quote: '下頦與喉部上方金黃色，胸部上方有紅斑' } },
  ],
  sibia: [
    { id: 'crown', x: 35, y: 23, part: '頭頂', note: '從額到後頭黑色，有閃亮光澤；雌雄同色。', source: { ...TAIEOL(73454), quote: '自額至後頭黑色有閃亮光澤' } },
    { id: 'eye-line', x: 47, y: 29, part: '白色過眼線', note: '白色過眼線從眼先經過眼周到耳羽，一直延長到頭後，是名字的由來。', source: { ...TAIEOL(73454), quote: '過眼線白色，由眼先，眼周圍至耳羽，並延長至頭後' } },
    { id: 'belly', x: 65, y: 55, part: '腹部', note: '腹部與尾下覆羽淡栗褐色。', source: { ...TAIEOL(73454), quote: '腹、尾下覆羽淡栗褐色' } },
  ],
  greenTit: [
    { id: 'cheek', x: 54, y: 35, part: '頭與臉頰', note: '頭部黑藍色，臉頰白色，後頸有白斑。', source: { ...TAIEOL(75160), quote: '頭部黑藍色，臉頰白色，後頸有白斑' } },
    { id: 'wing-bars', x: 41, y: 44, part: '白色翼帶', note: '大覆羽和中覆羽形成兩條白色翼帶。', source: { ...TAIEOL(75160), quote: '大覆羽和中覆羽具兩條白色翼帶' } },
    { id: 'belly', x: 54, y: 51, part: '腹面黑色縱帶', note: '腹面黃色，下頦、喉部到腹部中央有一條黑色縱帶；雌鳥的黑帶比較窄、比較短。', source: { ...TAIEOL(75160), quote: '身體腹面黃色，下頦、喉部至腹部中央有一條黑色縱帶' } },
  ],
  bushtit: [
    { id: 'crown', x: 57, y: 39, part: '頭頂', note: '頭頂到頸後栗紅色；雌雄外形相同。', source: { ...TAIEOL(246317), quote: '頭頂至頸後栗紅色' } },
    { id: 'throat', x: 56, y: 55, part: '喉部黑斑', note: '喉部中央有一大塊黑色斑塊。', source: { ...TAIEOL(246317), quote: '喉部中央有大型黑色斑塊' } },
    { id: 'band', x: 69, y: 61, part: '胸前橫帶', note: '胸前有一道栗紅色橫帶。', source: { ...TAIEOL(246317), quote: '胸前有栗紅色橫帶' } },
  ],
  woodpecker: [
    { id: 'crown', x: 52, y: 31, part: '頭頂（雄鳥）', note: '雄鳥頭頂到後頸朱紅色、雜有黑色小斑點；雌鳥頭頂是黑色。', source: { ...TAIEOL(75423), quote: '頭頂至後頸朱紅色、雜有黑色小斑點' } },
    { id: 'face', x: 55, y: 36, part: '臉部', note: '眼先到耳羽乳白色，下緣與後緣有一道黑色橫帶。', source: { ...TAIEOL(75423), quote: '眼先至耳羽乳白色，其下緣及後緣有一黑色橫帶' } },
    { id: 'vent', x: 48, y: 62, part: '腹部與尾下', note: '腹部和尾下覆羽紅色，帶黑色縱紋（照片不是臺灣亞種，胸腹的縱紋與臺灣族群不一定相同）。', source: { ...TAIEOL(75423), quote: '腹部及尾下覆羽紅色，帶黑色縱紋' } },
  ],
  minivet: [
    { id: 'head', x: 52, y: 19, part: '頭與上背（雄鳥）', note: '雄鳥頭、上背、肩羽灰黑色；雌鳥身上的紅色部位換成鮮黃色。', source: { ...TAIEOL(74669), quote: '雄鳥喙黑色，虹膜黑褐色，頭、上背、肩羽灰黑色' } },
    { id: 'throat', x: 47, y: 27, part: '灰白色喉', note: '喉與頸灰白色，是「灰喉」的由來。', source: { ...TAIEOL(74669), quote: '初級飛羽中段為鮮豔朱紅色，喉、頸灰白色' } },
    { id: 'breast', x: 55, y: 43, part: '胸腹（雄鳥）', note: '雄鳥胸、腹、尾下覆羽鮮豔朱紅色。', source: { ...TAIEOL(74669), quote: '胸、腹、尾下覆羽為鮮豔朱紅色' } },
  ],
  laughingthrush: [
    { id: 'brow', x: 28, y: 21, part: '白色眉斑', note: '眉斑從上喙基部經過眼睛、耳羽上方到頸側，白色；雌雄同色。', source: { ...TAIEOL(73439), quote: '眉斑由上喙基部經眼、耳羽上方至頸側白色' } },
    { id: 'whisker', x: 23, y: 31, part: '白色頦線與栗色臉', note: '頦線從下喙基部到喉側白色，臉部濃栗色。', source: { ...TAIEOL(73439), quote: '頦線由下喙基部至喉側白色，顏面濃栗色' } },
    { id: 'wing', x: 42, y: 55, part: '金黃色翼', note: '初級飛羽外瓣基部金黃色，尾羽外瓣也是金黃色，舊名「金翼白眉」由此而來。', source: { ...TAIEOL(73439), quote: '初級飛羽外瓣基部金黃色' } },
  ],
  liocichla: [
    { id: 'crown', x: 60, y: 13, part: '頭頂', note: '頭頂到後頸石板灰色；雌雄同色。', source: { ...TAIEOL(73444), quote: '頭頂至後頸石板灰色' } },
    { id: 'eye-patch', x: 70, y: 20, part: '眼前黃斑', note: '過眼線黑色，眼前下方有一塊橙黃色斑。', source: { ...TAIEOL(73444), quote: '過眼線黑色，眼前下方有橙黃色斑' } },
    { id: 'throat', x: 65, y: 34, part: '喉與胸腹', note: '喉、前頸石板灰色，胸腹欖黃色。', source: { ...TAIEOL(73444), quote: '腮、喉、前頸石板灰色，胸、腹欖黃色' } },
  ],
  bambooPartridge: [
    { id: 'crown', x: 47, y: 34, part: '頭頂', note: '頭頂到後頸栗褐色；雌雄同色。', source: { ...TAIEOL(73074), quote: '頭頂至後頸栗褐色' } },
    { id: 'face', x: 45, y: 47, part: '臉與上胸', note: '眼先、臉頰、頸側、後頸和上胸暗灰色。', source: { ...TAIEOL(73074), quote: '眼先、臉頰、頸側、後頸及上胸暗灰色' } },
    { id: 'flank', x: 37, y: 58, part: '腹側斑點', note: '下胸、腋、腹側和尾下覆羽黃褐色，每片羽毛有栗色斑。', source: { ...TAIEOL(73074), quote: '下胸、腋、腹側和尾下覆羽黃褐色，各羽有栗色斑' } },
  ],
  whiteTailedRobin: [
    { id: 'forehead', x: 55, y: 14, part: '額與肩（雄鳥）', note: '雄鳥的額和肩部是銀藍色，其餘大致深藍色。', source: { ...TAIEOL(75129), quote: '雄鳥除了額及肩部為銀藍色' } },
    { id: 'body', x: 44, y: 42, part: '體色（雄鳥）', note: '雄鳥頰、喉黑色，全身大致深藍色；雌鳥體背欖褐色。', source: { ...TAIEOL(75129), quote: '頰、腮、喉黑色外，全身大致為深藍色' } },
    { id: 'tail', x: 27, y: 65, part: '尾羽白斑', note: '尾羽張開時可以看到兩塊大型白斑，是名字的由來。', source: { ...TAIEOL(75129), quote: '尾羽張開時，可見兩塊大型的白斑。' } },
  ],
  whitesThrush: [
    { id: 'eye', x: 28, y: 17, part: '眼圈與耳後', note: '眼圈白色，耳羽後方有一塊黑斑；雌雄同型。', source: { ...TAIEOL(243945), quote: '耳羽後具一黑色斑；眼圈白色。' } },
    { id: 'back', x: 50, y: 38, part: '鱗狀斑紋', note: '上體每片羽毛有黑色端斑和黃褐色次端斑，看起來像魚鱗。', source: { ...TAIEOL(243945), quote: '各羽有黑色端斑及黃褐色次端斑' } },
    { id: 'belly', x: 33, y: 58, part: '胸腹', note: '胸、腹、脇白色，每片羽毛都有黑色端斑。', source: { ...TAIEOL(243945), quote: '胸、腹及脇白色，各羽均具黑色端斑及白色次端斑' } },
  ],
  treepie: [
    { id: 'forehead', x: 45, y: 19, part: '額與頭頂', note: '額黑色，頭頂到後頸灰色。', source: { ...TAIEOL(244868), quote: '額黑色，頭頂至後頸灰色' } },
    { id: 'back', x: 57, y: 30, part: '背部', note: '背栗褐色，腰和尾上覆羽淺灰色。', source: { ...TAIEOL(244868), quote: '背栗褐色，腰和尾上覆羽淺灰色' } },
    { id: 'wing', x: 61, y: 43, part: '翼上白斑', note: '初級飛羽基部有一塊白斑。', source: { ...TAIEOL(244868), quote: '初級飛羽基部有一塊白斑' } },
  ],
  serpentEagle: [
    { id: 'crest', x: 57, y: 25, part: '冠羽', note: '頭頂到後枕有黑白相間的冠羽；雌雄同型。', source: { ...TAIEOL(74043), quote: '頭頂至後枕具黑白相間的冠羽' } },
    { id: 'cere', x: 68, y: 27, part: '黃色蠟膜', note: '眼睛黃色，眼先和蠟膜鮮黃色。', source: { ...TAIEOL(74043), quote: '眼黃色，眼先及蠟膜鮮黃色' } },
    { id: 'tail', x: 42, y: 76, part: '尾羽白帶', note: '尾羽褐色，有一道白色橫帶。', source: { ...TAIEOL(74043), quote: '尾羽褐色，有一白色橫帶' } },
  ],
  // 2026/12/15 雪見新增
  yellowTit: [
    { id: 'crest', x: 44, y: 29, part: '黑色羽冠', note: '頭頂到後頸黑色，有黑色羽冠（照片看不出雌雄：雄鳥泄殖腔四周黑色，雌鳥不是）。', source: { ...TAIEOL(73287), quote: '雄鳥頭頂至後頸黑色，有黑色羽冠' } },
    { id: 'belly', x: 46, y: 52, part: '黃色臉與腹', note: '臉部與身體腹面黃色。', source: { ...TAIEOL(73287), quote: '臉部與身體腹面黃色' } },
    { id: 'wing', x: 56, y: 53, part: '藍灰色背翼', note: '翼、背到尾部藍灰色。', source: { ...XJ_BIRDSONG_2009, quote: '頭頂具羽冠，腹部鵝黃色，翼、背至尾部藍灰色' } },
  ],
  woodOwl: [
    { id: 'disc', x: 60, y: 27, part: '臉盤', note: '土褐色臉盤明顯，嘴基長有剛毛（照片是印度的族群，臉盤顏色與臺灣亞種可能略有不同）。', source: { ...spnpPage('birds/550', '嘴基著生剛毛，土褐色臉盤明顯') } },
    { id: 'eye', x: 42, y: 28, part: '眼睛', note: '眼睛深褐色，有粉紅色的細眼圈。', source: { ...TAIEOL(75467), quote: '眼深褐色，具粉紅色的細眼圈' } },
    { id: 'breast', x: 50, y: 46, part: '胸腹橫紋', note: '胸腹淡黃褐色，綴有褐色橫紋。', source: { ...spnpPage('birds/550', '胸腹淡黃褐色綴有褐色橫紋') } },
  ],
  serow: [
    { id: 'horns', x: 59, y: 47, part: '角', note: '雌雄都有一對洞角，終生不脫落，尖端略向後彎。', source: { ...spnpPage('mammals/540', '一對洞角，終生不脫落') } },
    { id: 'throat', x: 60, y: 61, part: '喉部', note: '腮、喉和上頸淺黃褐色。', source: { ...spnpPage('mammals/540', '腮、喉部和上頸為淺黃褐色') } },
    { id: 'body', x: 48, y: 61, part: '體色', note: '全身深褐色。', source: { ...spnpPage('mammals/540', '全體為深褐色') } },
  ],
  sambar: [
    { id: 'antlers', x: 68, y: 35, part: '角（雄鹿）', note: '雄鹿的角大而結實，頸部和前胸有鬃毛；母鹿沒有角。', source: { ...spnpPage('mammals/539', '雄鹿頸部和前胸有鬃毛，角大而結實') } },
    { id: 'ear', x: 67, y: 41, part: '耳朵', note: '耳朵大而圓；喉部中央有一塊無毛的圓形腺體。', source: { ...spnpPage('mammals/539', '耳大而圓') } },
    { id: 'coat', x: 40, y: 50, part: '毛色', note: '夏季毛色較淡、黃褐色，冬季轉成暗褐色。', source: { ...TAIEOL(75525), quote: '夏季身體的毛色較淡，為黃褐色，冬季體色則呈暗褐色' } },
  ],
  marten: [
    { id: 'head', x: 55, y: 46, part: '頭部', note: '頭、後頸、背、四肢下半部和尾巴黑色或暗褐色。', source: { ...spnpPage('mammals/532', '頭、後頸、背、四肢下半部、尾為黑色或暗褐色') } },
    { id: 'chin', x: 57, y: 55, part: '下顎', note: '下顎與臉頰白色。', source: { ...TAIEOL(75550), quote: '頭下顎部與臉頰為白色' } },
    { id: 'throat', x: 58, y: 69, part: '黃色喉胸', note: '下頜到胸部鮮黃色，是名字的由來。', source: { ...spnpPage('mammals/532', '下頜到胸部為鮮黃色') } },
  ],
  mongoose: [
    { id: 'stripe', x: 32, y: 52, part: '頸側白紋', note: '從嘴角到肩膀有一道明顯的白紋。', source: { ...spnpPage('mammals/531', '由口角至肩有顯著白紋') } },
    { id: 'fur', x: 58, y: 44, part: '長毛', note: '體毛很長，底端黑褐色、末端白色，看起來灰白交雜。', source: { ...spnpPage('mammals/531', '底端黑褐色，末端變為白色') } },
    { id: 'tail', x: 84, y: 47, part: '尾巴', note: '身體和尾巴的毛都長而蓬鬆。', source: { ...TAIEOL(75540), quote: '身體的體毛與尾毛均長而膨鬆' } },
  ],
  flyingSquirrel: [
    { id: 'back', x: 70, y: 37, part: '背部', note: '頭與體背面赤褐色；尾巴深褐色、尖端黑色。', source: { ...spnpPage('mammals/526', '頭與體背面赤褐色') } },
    { id: 'eye', x: 57, y: 51, part: '頭臉', note: '頭大、臉圓、眼睛大，吻部不突出；夜裡眼睛會反射燈光，很容易找到位置。', source: { ...spnpPage('mammals/526', '頭大、臉圓、眼大，吻不突出') } },
    { id: 'belly', x: 66, y: 70, part: '白色臉腹', note: '臉部和腹部白色，是名字的由來。', source: { ...spnpPage('mammals/526', '臉部及腹部為白色') } },
  ],
  sonani: [
    { id: 'parotoid', x: 77, y: 47, part: '頭部', note: '眼睛後方有一對腮腺，體側的肋間溝明顯。', source: { ...spnpPage('amphibians/11', '眼後具一對腮腺') } },
    { id: 'spots', x: 68, y: 47, part: '黃褐色斑', note: '背上有不規則的黃褐色淺色斑；部分個體是黃色斑點或網狀花紋。', source: { ...spnpPage('amphibians/11', '上有不規則黃褐色淺色斑') } },
    { id: 'back', x: 42, y: 57, part: '背部', note: '成體背部多半是深褐色或紅褐色；前肢、後肢都是四趾（臺灣山椒魚後肢是五趾）。', source: { ...spnpPage('amphibians/11', '成體背部多呈深褐色或紅褐色') } },
  ],
  cypress: [
    {
      id: 'bark',
      x: 55,
      y: 42,
      part: '樹皮',
      note: '樹皮較薄，有縱向淺溝裂；巨木常因蓮根菌腐蝕而樹幹中空。',
      source: { url: TFRI_CYPRESS, quote: '樹皮較薄縱向淺溝裂', note: '林業試驗所〈臺灣檜木之分布與特徵比較〉' },
    },
  ],
  balsam: [
    {
      id: 'corolla',
      x: 56,
      y: 52,
      part: '花冠',
      note: '總狀花序，一串 3～6 朵花；花冠淡紫紅色（最早的描述寫成黃色）。',
      source: { url: 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0200004', quote: '花冠淡紫紅色(原始描述為黃色)' },
    },
    { id: 'spur', x: 36, y: 44, part: '花距', note: '花的後方帶有尖狀的尾巴（花距）。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/418', quote: '紫紅色的小花帶有尖狀的尾巴' } },
  ],
  muntjac: [
    { id: 'forehead', x: 44, y: 35, part: '額部', note: '額部內緣到角基內側有黑色條紋。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/538', quote: '額部內緣至角基內側有黑色條紋' } },
    { id: 'body', x: 62, y: 60, part: '體型與角（雄羌）', note: '臺灣鹿科中體型最小；雄羌角短、只有年長的老羌角有分叉，上犬齒突出。', source: { ...TAIEOL(75514), quote: '僅年長老羌的角有分叉' } },
  ],
  treefrog: [
    { id: 'eye', x: 30, y: 49, part: '眼睛', note: '虹膜橘紅色；外形相似的臺北樹蛙虹膜是黃色。', source: { ...TAIEOL(225724), quote: '眼睛虹膜也是橘紅色的' } },
    { id: 'back', x: 40, y: 44, part: '背部', note: '背部光滑、綠色，偶有白色細點；股部周圍紅色帶大型黑斑（照片上看不到）。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/455', quote: '背部光滑呈綠色偶有白色細點' } },
    { id: 'toes', x: 29, y: 82, part: '指趾', note: '指趾端有明顯的吸盤。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/455', quote: '指趾端有明顯吸盤' } },
  ],
} satisfies Record<string, readonly Hotspot[]>

/* ---------- 三區資料 ---------- */

const WULING: Park = {
  id: 'wuling',
  name: '武陵',
  fullName: '武陵遊憩區',
  en: 'Wuling',
  keywords: ['七家灣溪', '櫻花鉤吻鮭', '秋楓'],
  tokens: { primary: '#264e46', accent: '#c86d51', glowA: 'rgb(38 78 70 / 0.1)', glowB: 'rgb(200 109 81 / 0.09)' },
  photos: { hero: 'wuling-stream' },
  landscape: {
    photo: 'wuling-autumn',
    title: '七家灣溪谷的秋色',
    text: '七家灣溪兩岸有臺灣赤楊、臺灣紅榨槭、楓香、青楓等紅葉植物；到了秋天，溪谷被染成紅黃繽紛的顏色。',
    source: { url: W, quote: '在秋季時，各種植物會渲染出紅黃繽紛的色彩，十分美麗' },
  },
  verse: '溪水冷冽　鮭影浮沉',
  intro: {
    text: '武陵地區海拔 1,750 公尺以上，七家灣溪終年冷冽清澈，是冰河時期遺留的臺灣櫻花鉤吻鮭最主要的家；北側的品田、池有、桃山與喀拉業四座高山，並稱「武陵四秀」。',
    source: { url: W },
  },
  elevation: {
    min: 1750,
    max: null,
    text: '海拔 1,750 公尺以上',
    landmark: { name: '武陵遊客中心', elevation: 1717 },
    sources: [
      { url: W, quote: '武陵地區海拔位於1,750公尺以上' },
      { url: W, quote: '武陵遊客中心標高約1,717公尺', note: '官方同頁兩個數字略有出入，照原文並列' },
    ],
  },
  climate: {
    annualMeanC: null,
    forestWeatherTitle: '武陵國家森林遊樂區',
    seasonal: { text: '夏季白天平均氣溫 20～23°C，冬季平均約 7～12°C', source: { url: W, quote: '夏季白天平均氣溫20-23度，冬季平均約7-12度' } },
  },
  ridge: {
    points: WULING_RIDGE,
    path: ridgePath(WULING_RIDGE),
    description: '武陵四秀：北側的品田山、池有山、桃山、喀拉業山（示意剪影）',
    peaks: [
      { name: '喀拉業山', elevation: 3133, x: 240, y: 96, source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '喀拉業山3133公尺' } },
      {
        name: '桃山',
        elevation: 3325,
        x: 540,
        y: 70,
        source: {
          url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route',
          note: '官網寫「桃山3133公尺」，與喀拉業山同值，疑為誤植；採多數來源的 3,325 公尺（2026/12/14 使用者確認）',
        },
      },
      { name: '池有山', elevation: 3303, x: 860, y: 80, source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '池有山3303公尺' } },
      { name: '品田山', elevation: 3524, x: 930, y: 40, source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '品田山3524公尺' } },
    ],
  },
  species: [
    {
      id: 'formosan-landlocked-salmon',
      name: '臺灣櫻花鉤吻鮭',
      scientificName: 'Oncorhynchus masou formosanus',
      synonyms: ['Oncorhynchus formosanus'],
      kind: '魚類',
      status: { taiwan: '一級', iucn: 'CR', redListTw: 'NNT' },
      elevation: null,
      ecology:
        '冰河時期遺留的陸封型鮭魚，是武陵地區最具代表性的動物。棲息於七家灣溪水系，溪水終年約 3～20°C，主要分布在水溫低於 17°C 的河段。',
      photo: 'sp-salmon',
      hotspots: HOTSPOTS.salmon,
      pairedWith: {
        id: 'guanwu-salamander',
        note: '武陵的櫻花鉤吻鮭是冰河時期遺留的陸封型鮭魚；林業署也把觀霧山椒魚、紅檜列為觀霧的冰河期留存物種。',
      },
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/florafauna/fish/1', quote: '水溫終年約在3~20℃；台灣鮭魚主要棲息在水溫低於17℃的河段' },
        { url: W, quote: '武陵地區最具代表性的動物資源' },
        taicol('Oncorhynchus masou formosanus'),
      ],
    },
    {
      id: 'tawny-fish-owl',
      name: '黃魚鴞',
      scientificName: 'Ketupa flavipes',
      kind: '鳥類',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: null,
      ecology: '臺灣最大的貓頭鷹，身長可達 55 公分、體重 2.6 公斤，沿溪流捕食魚類，被稱為最慓悍的溪鳥。',
      photo: 'sp-fish-owl',
      hotspots: HOTSPOTS.fishOwl,
      sources: [
        { url: W, quote: '身長可達55公分，體重達2.6公斤，臺灣最大的貓頭鷹，也是最慓悍的溪鳥－黃魚鴞' },
        taicol('Ketupa flavipes'),
      ],
    },
    {
      id: 'swinhoes-pheasant',
      name: '藍腹鷴',
      scientificName: 'Lophura swinhoii',
      kind: '鳥類',
      status: { taiwan: '二級', iucn: 'NT', redListTw: null },
      elevation: { min: 300, max: 2300 },
      ecology: '臺灣特有種雉科鳥類，棲息於海拔 2,300 公尺以下闊葉林的底層。官方指出桃山瀑布步道是武陵最容易遇見藍腹鷴與白眉林鴝的地方。',
      endemic: '特有種',
      pairedWith: {
        id: 'mikado-pheasant',
        note: '同為臺灣特有的雉科鳥類，海拔分層明顯：藍腹鷴在 2,300 公尺以下的闊葉林底層，帝雉在 1,800～3,300 公尺的針闊葉混合林下。',
      },
      photo: 'sp-pheasant',
      hotspots: HOTSPOTS.pheasant,
      sources: [
        { url: W, quote: '這裡是武陵最容易看到白眉林鴝以及藍腹鷴的地方' },
        { ...TAIEOL(73078, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，顏重威）'), quote: '山丘300公尺至中山海拔高度2300公尺以下闊葉樹林' },
        taicol('Lophura swinhoii'),
      ],
    },
    {
      id: 'mandarin-duck',
      name: '鴛鴦',
      scientificName: 'Aix galericulata',
      kind: '鳥類',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: null,
      ecology: '武陵常年可見的溪鳥，在溪邊老樹的樹洞裡繁殖，主要分布在有勝溪；七家灣溪迎賓橋下與觀魚台偶爾也看得到。',
      photo: 'sp-mandarin',
      hotspots: HOTSPOTS.mandarin,
      sources: [
        { url: W, quote: '七家灣溪迎賓橋下及觀魚台，偶而可見鴛鴦的蹤跡' },
        { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1742', quote: '鴛鴦在溪邊的老樹樹洞內繁殖' },
        taicol('Aix galericulata'),
      ],
    },
    {
      id: 'taiwan-whistling-thrush',
      name: '臺灣紫嘯鶇',
      scientificName: 'Myophonus insularis',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: null,
      ecology: '和七家灣溪共生的溪鳥。叫聲是像煞車聲的長聲鳴叫，繁殖期雄鳥則婉轉鳴唱；在岩壁、橋墩築巢，武陵的紫嘯鶇最早 5 月下旬才開始築巢。',
      photo: 'sp-whistling-thrush',
      hotspots: HOTSPOTS.whistlingThrush,
      sources: [
        { url: W, quote: '伴隨七家灣溪溪流生態共生的溪鳥，如紫嘯鶇' },
        { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1687', quote: '有如煞車聲的長聲鳴叫' },
        { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1742', quote: '繁殖在岩壁、橋墩' },
        taicol('Myophonus insularis'),
      ],
    },
    {
      id: 'formosan-macaque',
      name: '臺灣獼猴',
      scientificName: 'Macaca cyclopis',
      kind: '哺乳類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: null, note: '2019 年 1 月 9 日起調整為一般類野生動物' },
      elevation: { min: null, max: 3600, note: '林業署：從平地到海拔 3,600 公尺的森林都有紀錄' },
      ecology: '武陵體型最大的哺乳動物之一。成群生活，一群多半 20 隻左右；白天活動，清晨和黃昏是覓食高峰。武陵有人猴衝突，請遵守不餵食、不挑釁、不接觸、食物不外露。',
      photo: 'sp-macaque',
      hotspots: HOTSPOTS.macaque,
      sources: [
        { url: W, quote: '武陵地區體型最大的哺乳動物有臺灣獼猴' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/527', quote: '清晨和黃昏為覓食高峰' },
        { url: 'https://www.forest.gov.tw/MagazineFile/6926', quote: '從平地到海拔3,600 公尺高之森林裡，皆有出現紀錄' },
        taicol('Macaca cyclopis'),
      ],
    },
    {
      id: 'taiwan-red-pine',
      name: '臺灣二葉松',
      scientificName: 'Pinus taiwanensis',
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: null, note: '植物不適用野生動物保育等級' },
      elevation: null,
      ecology: '喜歡陽光的樹種。七家灣溪兩岸有許多高聳孤立的臺灣二葉松，三月滿樹立起毬花。成片的二葉松林也是高山林火容易延燒的地方。',
      photo: 'sp-pine',
      hotspots: HOTSPOTS.pine,
      sources: [
        { url: W, quote: '許多高聳孤立的臺灣二葉松' },
        { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '立起滿樹的毬花' },
        { url: 'https://www.forest.gov.tw/MagazineFile/7258', quote: '高山林火的彈藥庫：二葉松林' },
        TAIEOL(219439, 'TaiEOL 臺灣生命大百科'),
      ],
    },
    {
      id: 'sonani-salamander',
      name: '楚南氏山椒魚',
      scientificName: 'Hynobius sonani',
      kind: '兩生類',
      endemic: '特有種',
      status: { taiwan: '一級', iucn: 'EN', redListTw: 'NEN', note: '2025 年起與臺灣山椒魚的中文名、學名對調（改名前的文獻寫作「臺灣山椒魚」）' },
      elevation: { min: 2000, max: 3100, note: '雪霸處：海拔 2,000～3,100 公尺；林業署保育行動計畫寫 2,100～3,400 公尺' },
      ecology: '臺灣特有種，林業署說主要分布在雪霸及太魯閣國家公園。棲息在高海拔針葉林或闊葉林的底層與溪流附近，常躲在扁平岩石、腐木底下，吃小型無脊椎動物；數量十分稀少。雪霸處委託調查記載武陵四秀的品田山、池有山都有分布（報告寫於改名前，原文作「臺灣山椒魚」）。',
      photo: 'sp-sonani',
      hotspots: HOTSPOTS.sonani,
      sources: [
        spnpPage('amphibians/11', '分布於雪山山脈與中央山脈的北段，海拔2000至3100公尺的中高海拔地區原始森林中，數量十分稀少'),
        spnpPage('amphibians/11', '棲息於高海拔針葉林或闊葉林底層與溪流附近，以小型無脊椎為食'),
        { url: 'https://www.forest.gov.tw/file/199275', quote: '楚南氏山椒魚主要分布在雪霸及太魯閣國家公園', note: '林業及自然保育署等《臺灣的山椒魚保育行動計畫（第二版）》（2025）' },
        { url: 'https://www.forest.gov.tw/file/199275', quote: '常棲息於扁平的岩石、腐木底下', note: '林業及自然保育署等《臺灣的山椒魚保育行動計畫（第二版）》（2025）' },
        { url: 'https://www.forest.gov.tw/file/199275', quote: '前肢有4指，後肢亦為4趾', note: '林業及自然保育署等《臺灣的山椒魚保育行動計畫（第二版）》（2025）' },
        { url: 'https://www.spnp.gov.tw/uploads/files/e69c7ac7eae0b85d53e1776216637681.pdf', quote: '臺灣山椒魚於園內的分布包含大鹿林道、境界山、九九山莊、大霸尖山、武陵四秀（品田山、池有山）', note: '雪霸處委託報告〈雪霸國家公園園區山椒魚族群生態及生物學調查〉（2024；改名前用語，即今楚南氏山椒魚）' },
        taicol('Hynobius sonani'),
      ],
    },
    {
      id: 'pseudotsuga-wilsoniana',
      name: '臺灣黃杉',
      scientificName: 'Pseudotsuga wilsoniana',
      synonyms: ['台灣黃杉'],
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'VU', redListTw: 'NLC' },
      elevation: { min: 1000, max: 2700, note: '主產於臺中至新竹一帶（林業保育署《台灣樹木解說》）' },
      ecology: '雪霸處寫七家灣溪河岸有許多高聳孤立的臺灣黃杉，武陵管理站旁的步道沿線也看得到。臺灣特有種，喬木可高達 50 公尺；葉子扁平、扭成兩列。',
      photo: 'sp-pseudotsuga',
      hotspots: [
        { id: 'leaf', x: 50, y: 45, part: '扭成兩列的葉', note: '葉線形、扁平，扭成兩列。', source: { ...TAIEOL(36923), quote: '葉線形，扁平，扭成2列' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '除了許多高聳孤立的臺灣二葉松、臺灣鐵杉、臺灣黃杉外' },
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '沿線有臺灣胡桃、臺灣黃杉、殼斗科植物、大葉溲疏等灌木' },
        { ...TAIEOL(36923), quote: '喬木高可達50 m；樹皮厚，深縱裂' },
        taicol('Pseudotsuga wilsoniana'),
      ],
    },
    {
      id: 'taiwania-cryptomerioides',
      name: '臺灣杉',
      scientificName: 'Taiwania cryptomerioides',
      synonyms: ['台灣杉'],
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'VU', redListTw: 'NEN' },
      elevation: null,
      ecology: '雪霸處寫武陵路底往桃山瀑布的步道沿線，有成片的巒大杉與臺灣杉造林地。臺灣特有種，分布在中央山脈中海拔山區，散生或長成純林。',
      photo: 'sp-taiwania',
      hotspots: [
        { id: 'leaf', x: 50, y: 45, part: '鉆形葉', note: '老樹小枝的葉是鱗片狀的鉆形葉，長 3～5 公釐。', source: { ...TAIEOL(36957), quote: '老樹小枝之鱗片狀鉆形葉長3-5mm' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '武陵路底往桃山瀑布的步道沿線，就有成片巒大杉與臺灣杉的造林地。' },
        { ...TAIEOL(36957), quote: '特有種。中央山脈中海拔山區，散生或成純林。' },
        taicol('Taiwania cryptomerioides'),
      ],
    },
    {
      id: 'juglans-cathayensis',
      name: '臺灣胡桃',
      scientificName: 'Juglans cathayensis',
      synonyms: ['野核桃', '華東野核桃'],
      kind: '植物',
      status: { taiwan: null, iucn: null, redListTw: 'NLC' },
      elevation: { min: 1200, max: 2000 },
      ecology: '雪霸處把臺灣胡桃列為七家灣溪河岸重要的紅葉或落果植物之一。落葉大喬木，一回奇數羽狀複葉；林業保育署寫它多見於海拔 1,200～2,000 公尺的闊葉林，種仁可以吃、也可入藥。',
      photo: 'sp-juglans',
      hotspots: [
        { id: 'leaf', x: 66, y: 18, part: '奇數羽狀複葉', note: '奇數羽狀複葉，總葉柄有密毛。', source: { url: 'https://subjectweb.forest.gov.tw/species/twtrees/book3/53.htm', quote: '奇數羽狀複葉，總葉柄有密毛' } },
        { id: 'twig', x: 42, y: 85, part: '小枝', note: '小枝有黏質腺毛。', source: { url: 'https://subjectweb.forest.gov.tw/species/twtrees/book3/53.htm', quote: '小枝被粘質腺毛' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '臺灣赤楊、臺灣紅榨槭、楓香、霧社櫻、臺灣胡桃、青楓、山枇杷、青剛櫟、栓皮櫟等都是優勢且重要的紅葉或落果植物' },
        { url: 'https://subjectweb.forest.gov.tw/species/twtrees/book3/53.htm', quote: '之闊葉樹林中，喜濕潤肥沃之地' },
        { url: 'https://subjectweb.forest.gov.tw/species/twtrees/book3/53.htm', quote: '種仁可食亦入藥' },
        taicol('Juglans cathayensis'),
      ],
    },
    {
      id: 'acer-morrisonense-wuling',
      name: '臺灣紅榨槭',
      scientificName: 'Acer morrisonense',
      synonyms: ['Acer rubescens'],
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: null, redListTw: 'NLC' },
      elevation: null,
      ecology: '雪霸處把臺灣紅榨槭列為七家灣溪河岸重要的紅葉植物；秋天和臺灣赤楊、楓香、青楓一起，把溪谷染成紅黃繽紛的顏色。',
      photo: 'sp-acer-morrisonense',
      hotspots: [
        { id: 'leaf', x: 57, y: 47, part: '紅葉', note: '秋天轉紅的葉子；雪霸處列為重要的紅葉或落果植物。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '都是優勢且重要的紅葉或落果植物' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '臺灣赤楊、臺灣紅榨槭、楓香、霧社櫻、臺灣胡桃、青楓、山枇杷、青剛櫟、栓皮櫟等都是優勢且重要的紅葉或落果植物' },
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '在秋季時，各種植物會渲染出紅黃繽紛的色彩，十分美麗' },
        taicol('Acer morrisonense'),
      ],
    },
    {
      id: 'plumbeous-water-redstart',
      name: '鉛色水鶇',
      scientificName: 'Phoenicurus fuliginosus affinis',
      synonyms: ['Rhyacornis fuliginosa'],
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: 'NVU' },
      elevation: null,
      ecology: '雪霸處稱牠「石頭上的舞孃」。七家灣溪的溪鳥之一，常在溪石上跳躍、或站在岩石上等著捕捉飛過的昆蟲；雪霸處用糞便 DNA 分析，發現牠近九成吃的是昆蟲。',
      photo: 'sp-water-redstart',
      hotspots: [
        { id: 'rock', x: 52, y: 82, part: '站在溪石上', note: '常在石頭上跳躍捕食，或站在溪流岩石上等待飛過的昆蟲。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1726', quote: '鉛色水鶇卻常在石頭上跳躍捕食陸生昆蟲或站立在溪流岩石上等待' } },
        { id: 'body', x: 50, y: 45, part: '體長約 13 公分', note: '體長約 13 公分。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1726', quote: '約13公分長的鉛色水鶇' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '石頭上的舞孃－鉛色水鶇' },
        { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1726', quote: '序列比對結果有近九成是節肢動物中之昆蟲類群' },
        taicol('Phoenicurus fuliginosus affinis'),
      ],
    },
    {
      id: 'black-throated-bushtit-wuling',
      name: '紅頭山雀',
      scientificName: 'Aegithalos concinnus concinnus',
      synonyms: ['紅頭長尾山雀'],
      kind: '鳥類',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: 1000, max: null, note: '臺灣主要在海拔 1,000 公尺以上的山地森林（TaiEOL）' },
      ecology: '雪霸處寫紅頭山雀是武陵遊憩區普遍看得到的鳥。常幾十隻一大群，在枝椏間跳躍、倒吊在枝上找昆蟲，一邊移動一邊發出尖細的叫聲。',
      photo: 'sp-bushtit',
      hotspots: HOTSPOTS.bushtit,
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '武陵遊憩區普遍可見的紅頭山雀、冠羽畫眉、白耳畫眉' },
        { ...TAIEOL(246317), quote: '常數十隻組成大群棲息於低、中、高海拔森林的中、上層喬木或灌叢中' },
        { ...TAIEOL(246317), quote: '台灣主要出現於海拔 1,000m 以上的山地森林環境' },
        taicol('Aegithalos concinnus concinnus'),
      ],
    },
    {
      id: 'broad-tailed-swallowtail-wuling',
      name: '寬尾鳳蝶',
      scientificName: 'Papilio maraho',
      synonyms: ['臺灣寬尾鳳蝶', 'Agehana maraho'],
      kind: '昆蟲',
      endemic: '特有種',
      status: { taiwan: '一級', iucn: 'NT', redListTw: 'NNT' },
      elevation: null,
      ecology: '臺灣特有種、一級保育類。雪霸處說近年族群只在宜蘭太平山一帶比較容易見到；2023 年起和武陵農場等組成保育平台，2025 年在武陵農場一起營造 0.3 公頃棲地，種下牠唯一的食草臺灣檫樹。',
      photo: 'sp-swallowtail',
      hotspots: HOTSPOTS.swallowtail,
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3719', quote: '並於114年與武陵農場共同營造0.3公頃棲地' },
        { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3719', quote: '族群僅於宜蘭太平山地區較易發現蹤影' },
        { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3719', quote: '寄植物僅有「臺灣檫樹」' },
        taicol('Papilio maraho'),
      ],
    },
  ],
  trails: [
    {
      id: 'taoshan-waterfall',
      name: '桃山瀑布步道',
      route: '武陵山莊 → 桃山瀑布',
      lengthKm: 4.3,
      lengthScope: 'one-way',
      difficulty: { level: 1, scale: 5 },
      duration: { text: '單程約 2 小時 10 分（各段時間合計）', minutes: 130 },
      note: '海拔 1,800～2,200 公尺、高度落差 400 公尺（林保署）。中途地點沒有官方海拔，為內插推估。',
      profile: profile([
        { km: 0, elevation: 1800, basis: 'derived', label: '武陵山莊' },
        { km: 0.2, label: '武陵吊橋' },
        { km: 0.6 },
        { km: 1.1, label: '桃山登山步道岔' },
        { km: 1.5, label: '松濤亭' },
        { km: 2.2 },
        { km: 2.9 },
        { km: 3.6, label: '池有登山步道岔' },
        { km: 4.2, label: '涼亭' },
        { km: 4.3, elevation: 2200, basis: 'derived', label: '桃山瀑布' },
      ]),
      sources: [
        { url: W, quote: '單程約 4.3公里，往返8.6 公里' },
        {
          url: 'https://recreation.forest.gov.tw/Trail/RT?tr_id=063',
          quote: '1,800 ~ 2,200 公尺',
          note: '起訖海拔取這個範圍的下限、上限；各段距離與時間也取自本頁',
        },
        { url: GRADING, note: '武陵吊橋→桃山瀑布→武陵吊橋，8.6 公里、0.5 天、難度 1' },
      ],
    },
    {
      id: 'xueshan-east-peak',
      name: '雪山東峰線',
      route: '雪山登山口 → 七卡山莊 → 雪山東峰',
      lengthKm: 5.1,
      lengthScope: 'one-way',
      difficulty: { level: 3, scale: 5 },
      duration: { text: '來回約 1 天（登山口至七卡山莊來回約 3 小時）', minutes: null },
      note: '登山口海拔由國家公園署雪東線範圍（2,140～3,886 公尺）的下限推得。',
      profile: profile([
        { km: 0, elevation: 2140, basis: 'derived', label: '雪山登山口' },
        { km: 0.5 },
        { km: 1.0 },
        { km: 1.5 },
        { km: 2.0, elevation: 2460, label: '七卡山莊' },
        { km: 2.6 },
        { km: 3.2 },
        { km: 3.8 },
        { km: 4.5 },
        { km: 5.1, elevation: 3201, label: '雪山東峰' },
      ]),
      sources: [
        { url: W, quote: '雪山登山口至七卡山莊單程2公里，來回約3小時' },
        { url: W, quote: '七卡山莊海拔2,460公尺' },
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route', quote: '雪山東峰5.1公里(單程)' },
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route', quote: '雪山東峰3201公尺' },
        { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP002', quote: '2140~3886公尺' },
        { url: GRADING, note: '雪山登山口→雪山東峰→雪山登山口，10.2 公里、1 天、難度 3' },
      ],
    },
  ],
}

const GUANWU: Park = {
  id: 'guanwu',
  name: '觀霧',
  fullName: '觀霧遊憩區',
  en: 'Guanwu',
  keywords: ['雲霧檜木林', '聖稜線', '山椒魚'],
  tokens: { primary: '#3b4d59', accent: '#8fa3b0', glowA: 'rgb(59 77 89 / 0.1)', glowB: 'rgb(255 255 255 / 0.9)' },
  photos: { hero: 'guanwu-sea-of-clouds' },
  landscape: {
    photo: 'guanwu-zhenshan',
    title: '觀霧最高峰：榛山',
    text: '榛山海拔 2,489 公尺，是觀霧的最高峰；山頂視野開闊，可以眺望整個雪霸國家公園和雪山山脈的聖稜線。',
    source: { url: `${SPNP_NEWS}3613`, quote: '榛山海拔2,489公尺，山頂視野開闊，可眺望整個雪霸國家公園園區及壯觀的雪山山脈聖稜線' },
  },
  verse: '雲起霧落　林深無聲',
  intro: {
    text: '觀霧海拔 2,000～2,500 公尺，是眺望聖稜線與大、小霸尖山的起點。原始森林是觀霧山椒魚在臺灣分布的最北界，也孕育國寶級的寬尾鳳蝶與牠唯一的食草臺灣檫樹。',
    source: { url: G },
  },
  elevation: {
    min: 2000,
    max: 2500,
    text: '海拔 2,000～2,500 公尺',
    landmark: { name: '觀霧山椒魚生態中心', elevation: 2050 },
    sources: [
      { url: G, quote: '海拔2000-2500公尺' },
      { url: G, quote: '觀霧山椒魚生態中心標高約2,050公尺' },
    ],
  },
  climate: { annualMeanC: null, forestWeatherTitle: '觀霧國家森林遊樂區', seasonal: null },
  ridge: {
    points: GUANWU_RIDGE,
    path: ridgePath(GUANWU_RIDGE),
    description: '聖稜線：大霸尖山的酒桶狀山頭與一旁的小霸尖山（示意剪影）',
    peaks: [
      { name: '大霸尖山', elevation: 3492, x: 748, y: 38, source: { url: X, quote: '大霸尖山（3,492m）' } },
      { name: '小霸尖山', elevation: 3418, x: 960, y: 70, source: { url: X, quote: '小霸尖山（3,418m）' } },
    ],
  },
  species: [
    {
      id: 'guanwu-salamander',
      name: '觀霧山椒魚',
      scientificName: 'Hynobius fucus',
      synonyms: ['Hynobius fuca'],
      kind: '兩生類',
      status: { taiwan: '一級', iucn: 'NT', redListTw: 'NEN' },
      elevation: { min: 1300, max: 2200 },
      ecology:
        '分布於雪山山脈海拔 1,300～2,200 公尺的原始森林，是山椒魚在臺灣分布的最北界。官網學名寫 Hynobius fuca，TaiCOL 有效名為 Hynobius fucus。',
      photo: 'sp-salamander',
      hotspots: HOTSPOTS.salamander,
      pairedWith: {
        id: 'formosan-landlocked-salmon',
        note: '林業署把觀霧山椒魚列為觀霧的冰河期留存物種；武陵的櫻花鉤吻鮭同樣是冰河時期遺留下來的。',
      },
      sources: [
        {
          url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/461',
          quote: '分布於雪山山脈海拔1300至2200公尺中高海拔地區的原始森林中，且分布區域是山椒魚在台灣的最北界',
        },
        taicol('Hynobius fucus'),
      ],
    },
    {
      id: 'broad-tailed-swallowtail',
      name: '寬尾鳳蝶',
      scientificName: 'Papilio maraho',
      synonyms: ['Agehana maraho'],
      kind: '昆蟲',
      status: { taiwan: '一級', iucn: 'NT', redListTw: null },
      elevation: null,
      ecology: '臺灣特有種，被列為國寶級的蝴蝶。幼蟲唯一的食草是臺灣檫樹，族群與檫樹的存續緊密相連。',
      photo: 'sp-swallowtail',
      hotspots: HOTSPOTS.swallowtail,
      endemic: '特有種',
      pairedWith: { id: 'taiwan-sassafras', note: '寬尾鳳蝶幼蟲唯一的食草是臺灣檫樹，兩者的存續緊密相連，在觀霧都看得到。' },
      sources: [
        { url: G, quote: '最特殊的是台灣特有種列為國寶級的寬尾鳳蝶' },
        { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP003', quote: '母蝶產卵在台灣檫樹葉片中肋附近，這也是唯一的食草' },
        taicol('Papilio maraho'),
      ],
    },
    {
      id: 'taiwan-sassafras',
      name: '臺灣檫樹',
      scientificName: 'Sassafras randaiense',
      kind: '植物',
      status: { taiwan: null, iucn: 'NT', redListTw: 'NNT', note: '植物不適用野生動物保育等級' },
      elevation: { min: 1800, max: null, note: '官網原文「海拔1,800～25,00公尺」上限有誤植，暫不填' },
      ecology: '第三紀冰河孑遺植物，幼葉是保育類寬尾鳳蝶幼蟲的主要食物來源。',
      photo: 'sp-sassafras',
      hotspots: HOTSPOTS.sassafras,
      pairedWith: { id: 'broad-tailed-swallowtail', note: '臺灣檫樹的幼葉是寬尾鳳蝶幼蟲的主要食物，兩者的存續緊密相連。' },
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/449', quote: '其幼葉又為保育類寬尾鳳蝶的主要食餌來源' },
        taicol('Sassafras randaiense'),
      ],
    },
    {
      id: 'mikado-pheasant',
      name: '帝雉（黑長尾雉）',
      scientificName: 'Syrmaticus mikado',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: { min: 1800, max: 3300 },
      ecology: '雪霸處列為觀霧較特殊或常見的鳥類。機警羞怯，晨昏覓食、在地面築巢；林業署說想在觀霧遇見帝雉，首要條件是起得夠早。觀霧官方粉專回覆遊客：樂山林道比較容易看到帝雉。',
      layer: '地面及灌木草叢',
      photo: 'sp-mikado',
      hotspots: HOTSPOTS.mikado,
      pairedWith: {
        id: 'swinhoes-pheasant',
        note: '同為臺灣特有的雉科鳥類，海拔分層明顯：藍腹鷴在 2,300 公尺以下的闊葉林底層，帝雉在 1,800～3,300 公尺的針闊葉混合林下。',
      },
      sources: [
        { url: G, quote: '較特殊或常見的有黑長尾雉' },
        { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=B0152', quote: '機警羞怯，於晨昏覓食' },
        { url: GF, quote: '首要條件是要起得夠早' },
        gwBirds('樂山林道比較容易看到帝雉'),
        { url: 'https://kgonline-en.forest.gov.tw/caution/index.php?parent_id=234', quote: '海拔1,800-3,300公尺的針闊葉混合林下' },
        taicol('Syrmaticus mikado'),
      ],
    },
    {
      id: 'taiwan-yuhina',
      name: '冠羽畫眉',
      scientificName: 'Yuhina brunneiceps',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 1200, max: 2800 },
      ecology: '林業署寫觀霧的春天「冠羽畫眉在櫻花樹間流串」。常 3～7 隻成小群，好幾對親鳥共組一群、共用一個巢；叫聲像「吐米酒－」。冬季冷時會往低海拔移動。',
      layer: '樹冠中上層',
      photo: 'sp-yuhina',
      hotspots: HOTSPOTS.yuhina,
      sources: [
        { url: GF, quote: '冠羽畫眉在櫻花樹間流串' },
        gwBirds('抬頭可見的樹冠中上層'),
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/10', quote: '婉轉悅耳似「吐米酒－」圓潤之聲' },
        { ...TAIEOL(73458), quote: '多對親鳥共同組成一個群體，共用1巢' },
        { ...TAIEOL(73458), quote: '海拔 1,200 至2,800m' },
        taicol('Yuhina brunneiceps'),
      ],
    },
    {
      id: 'collared-bush-robin',
      name: '栗背林鴝',
      scientificName: 'Tarsiger johnstoniae',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 1650, max: 3550, note: '繁殖季 2,600～3,550 公尺，非繁殖季降到 1,650～2,820 公尺（臺灣鳥類誌）' },
      ecology: '林業署介紹觀霧國家森林遊樂區的鳥種之一。在林下濃密的矮叢與地面活動，有垂直遷移：繁殖季在高海拔針葉林下，非繁殖季下到中海拔的闊葉林與針闊葉混合林；常把巢築在路旁的土牆或石壁縫隙。',
      photo: 'sp-bush-robin',
      hotspots: HOTSPOTS.bushRobin,
      sources: [
        { url: 'https://recreation.forest.gov.tw/News/News?id=20260128001', quote: '觀霧國家森林遊樂區的栗背林鴝', note: '林業及自然保育署新竹分署' },
        { ...TAIEOL(73281), quote: '非繁殖季節出現於海拔1,650至2,820m' },
        { ...TAIEOL(73281), quote: '築巢於路旁的土牆或石壁縫隙裡' },
        taicol('Tarsiger johnstoniae'),
      ],
    },
    {
      id: 'taiwan-barbet',
      name: '五色鳥',
      scientificName: 'Psilopogon nuchalis',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: null, max: 2400, note: '海拔 2,400 公尺以下（TaiEOL）' },
      ecology: '觀霧官方粉專列在「抬頭可見的樹冠中上層」。臺灣特有種，雌雄外形相同；在闊葉林或樹木枝葉濃密的地方活動，吃野果、水果和少量昆蟲，會在樹上自己鑿洞繁殖。',
      layer: '樹冠中上層',
      photo: 'sp-barbet',
      hotspots: HOTSPOTS.barbet,
      sources: [
        gwBirds('#五色鳥'),
        { ...TAIEOL(73518), quote: '廣泛分布於海拔2,400公尺以下的地區' },
        { ...TAIEOL(73518), quote: '以野果、水果及少量的昆蟲等為食。' },
        { ...TAIEOL(73518), quote: '會在樹上自行鑿洞繁殖' },
        taicol('Psilopogon nuchalis'),
      ],
    },
    {
      id: 'white-eared-sibia',
      name: '白耳畫眉',
      scientificName: 'Heterophasia auricularis',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: 2400, note: '冬季會垂直遷移到海拔 300 公尺的丘陵（TaiEOL）' },
      ecology: '觀霧官方粉專列在「抬頭可見的樹冠中上層」。臺灣特有種，雌雄同色；雜食，在樹上吃花蜜、果實與昆蟲。雪霸處形容牠的哨音似「飛、飛、飛呀－」，警戒時發出像機關槍掃射的連續聲。',
      layer: '樹冠中上層',
      photo: 'sp-sibia',
      hotspots: HOTSPOTS.sibia,
      sources: [
        gwBirds('#白耳畫眉'),
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/543', quote: '於警戒時會發出似機關槍掃射之「得、得、得……」之連續聲' },
        { ...TAIEOL(73454), quote: '中海拔 1,000 至 2,400m 的闊葉樹林' },
        { ...TAIEOL(73454), quote: '雜食性。在樹上啄食花蜜、果實，以及各種昆蟲。' },
        taicol('Heterophasia auricularis'),
      ],
    },
    {
      id: 'green-backed-tit',
      name: '青背山雀',
      scientificName: 'Parus monticolus',
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: null, max: null, note: 'TaiEOL 寫「中、高海拔闊葉樹林帶」，部分個體冬天會往下降，沒有公尺數' },
      ecology: '觀霧官方粉專列在「抬頭可見的樹冠中上層」。林業署寫觀霧「山莊木屋牆上的小小圓洞是青背山雀的遊戲間」。雪霸處說牠春夏在樹洞、電線桿孔洞繁殖，也會利用人工巢箱，繁殖期常唱「青、青、青、青…」。',
      layer: '樹冠中上層',
      photo: 'sp-green-tit',
      hotspots: HOTSPOTS.greenTit,
      sources: [
        gwBirds('#青背山雀'),
        { url: GF, quote: '山莊木屋牆上的小小圓洞是青背山雀的遊戲間' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/546', quote: '也會利用人工巢箱繁殖' },
        { ...TAIEOL(75160), quote: '台灣分布於中、高海拔闊葉樹林帶。' },
        taicol('Parus monticolus'),
      ],
    },
    {
      id: 'black-throated-bushtit',
      name: '紅頭山雀',
      scientificName: 'Aegithalos concinnus',
      kind: '鳥類',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: null, note: '主要在海拔 1,000 公尺以上的山地森林，冬季降到低海拔（TaiEOL）' },
      ecology: '觀霧官方粉專列在「抬頭可見的樹冠中上層」。雌雄外形相同；在枝椏間跳躍穿梭，或倒吊在枝上覓食，以昆蟲為主，也吃少量果實與草籽。',
      layer: '樹冠中上層',
      photo: 'sp-bushtit',
      hotspots: HOTSPOTS.bushtit,
      sources: [
        gwBirds('#紅頭山雀'),
        { ...TAIEOL(246317), quote: '主要出現於海拔 1,000m 以上的山地森林環境' },
        { ...TAIEOL(246317), quote: '會在枝椏間跳躍穿梭活動，或倒吊於枝上覓食' },
        taicol('Aegithalos concinnus'),
      ],
    },
    {
      id: 'white-backed-woodpecker',
      name: '大赤啄木',
      scientificName: 'Dendrocopos leucotos',
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: 2800 },
      ecology: '觀霧官方粉專列在「抬頭可見的樹冠中上層」。臺灣特有亞種，特別喜愛闊葉樹林，大多單獨活動，主食是藏在樹幹裡的昆蟲。雄鳥頭頂朱紅色，雌鳥頭頂黑色。',
      layer: '樹冠中上層',
      photo: 'sp-woodpecker',
      hotspots: HOTSPOTS.woodpecker,
      sources: [
        gwBirds('#大赤啄木'),
        { url: 'https://taichung.forest.gov.tw/0000277', quote: '屬性：特有亞種', note: '林業及自然保育署臺中分署' },
        { ...TAIEOL(75423), quote: '分布於海拔1,000公尺至2,800公尺之間的山區' },
        { ...TAIEOL(75423), quote: '尤其喜愛闊葉樹林，大多單獨活動' },
        { ...TAIEOL(75423), quote: '以藏身於樹幹的昆蟲為主食' },
        taicol('Dendrocopos leucotos'),
      ],
    },
    {
      id: 'grey-chinned-minivet',
      name: '灰喉山椒鳥',
      scientificName: 'Pericrocotus solaris',
      kind: '鳥類',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: 300, max: 2500 },
      ecology: '觀霧官方粉專列在「抬頭可見的樹冠中上層」（貼文寫「灰喉山椒」）。喜歡闊葉樹林上層，很少停在針葉樹上；非繁殖季常和小卷尾混群覓食，可達數十到百餘隻成群。雄鳥紅、雌鳥黃。',
      layer: '樹冠中上層',
      photo: 'sp-minivet',
      hotspots: HOTSPOTS.minivet,
      sources: [
        gwBirds('#灰喉山椒'),
        { ...TAIEOL(74669), quote: '台灣海拔300公尺至2,500公尺之間的山區' },
        { ...TAIEOL(74669), quote: '喜愛闊葉樹林上層，甚少停棲於針葉樹上' },
        { ...TAIEOL(74669), quote: '非繁殖季經常與小卷尾形成混群共同覓食' },
        taicol('Pericrocotus solaris'),
      ],
    },
    {
      id: 'white-whiskered-laughingthrush',
      name: '臺灣噪眉（金翼白眉）',
      scientificName: 'Trochalopteron morrisonianum',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'NT', redListTw: null },
      elevation: { min: 1500, max: null, note: '棲息於海拔 2,300 公尺以上，寒冬下移到 1,500 公尺越冬（TaiEOL）；觀霧約 2,000 公尺，貼文寫的是冬季' },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」（貼文寫舊名「金翼白眉」）。臺灣特有種，雌雄同色；大多成對活動，非繁殖期也一樣。雜食，以無脊椎動物為主，也吃植物果實。',
      layer: '地面及灌木草叢',
      photo: 'sp-laughingthrush',
      hotspots: HOTSPOTS.laughingthrush,
      sources: [
        gwBirds('#金翼白眉'),
        { ...TAIEOL(73439), quote: '棲息於高山海拔 2,300m 以上的針闊葉混合林' },
        { ...TAIEOL(73439), quote: '寒冬時會向下遷移至海拔 1,500m 的山區越冬' },
        { ...TAIEOL(73439), quote: '大多以成對活動，即使在非繁殖期亦然' },
        taicol('Trochalopteron morrisonianum'),
      ],
    },
    {
      id: 'steeres-liocichla',
      name: '黃胸藪眉',
      scientificName: 'Liocichla steerii',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: 2800 },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」。常三五成小群在林緣開闊的矮叢裡吵鬧；個性沉穩、不怕人，可以近距離觀察。',
      layer: '地面及灌木草叢',
      photo: 'sp-liocichla',
      hotspots: HOTSPOTS.liocichla,
      sources: [
        gwBirds('#黃胸藪眉'),
        { ...TAIEOL(73444), quote: '棲息於中海拔山區 1,000m 至2,800m 闊葉樹林' },
        { ...TAIEOL(73444), quote: '常三、五成小群在林緣開闊的矮叢中聒噪喧囂' },
        { ...TAIEOL(73444), quote: '性甚沉穩，不怕人，可近距離觀察。' },
        taicol('Liocichla steerii'),
      ],
    },
    {
      id: 'taiwan-bamboo-partridge',
      name: '臺灣竹雞',
      scientificName: 'Bambusicola sonorivox',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: 300, max: 2300, note: '主要在 300～1,200 公尺的丘陵地，有時漫遊到 2,300 公尺（TaiEOL）' },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」（貼文寫「台灣竹雞」）。多半成小群在地面活動，以植物的果實、種子、嫩葉為主食；晚上停在樹上過夜，地點不固定。',
      layer: '地面及灌木草叢',
      photo: 'sp-bamboo-partridge',
      hotspots: HOTSPOTS.bambooPartridge,
      sources: [
        gwBirds('#台灣竹雞'),
        { ...TAIEOL(73074), quote: '有時也會漫遊到 2,300 公尺的山區' },
        { ...TAIEOL(73074), quote: '竹雞多以小群在地面上活動' },
        { ...TAIEOL(73074), quote: '夜棲於樹上，夜宿地點並不固定' },
        taicol('Bambusicola sonorivox'),
      ],
    },
    {
      id: 'swinhoes-pheasant-guanwu',
      name: '藍腹鷴',
      scientificName: 'Lophura swinhoii',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '二級', iucn: 'NT', redListTw: null },
      elevation: { min: 300, max: 2300 },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」；雪霸處也把藍腹鷴列為觀霧較特殊或常見的鳥類。臺灣特有種雉科鳥類，棲息於海拔 2,300 公尺以下闊葉林的底層。',
      layer: '地面及灌木草叢',
      photo: 'sp-pheasant',
      hotspots: HOTSPOTS.pheasant,
      pairedWith: {
        id: 'mikado-pheasant',
        note: '同為臺灣特有的雉科鳥類，海拔分層明顯：藍腹鷴在 2,300 公尺以下的闊葉林底層，帝雉在 1,800～3,300 公尺的針闊葉混合林下。',
      },
      sources: [
        gwBirds('#藍腹鷴'),
        { url: G, quote: '較特殊或常見的有黑長尾雉、藍腹鷴' },
        { ...TAIEOL(73078, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，顏重威）'), quote: '山丘300公尺至中山海拔高度2300公尺以下闊葉樹林' },
        taicol('Lophura swinhoii'),
      ],
    },
    {
      id: 'white-tailed-robin',
      name: '白尾鴝',
      scientificName: 'Myiomela leucura',
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 500, max: 2300, note: '中部約 2,000 公尺的山區 3 月中旬才出現、11 月中旬離開（TaiEOL）' },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」。臺灣不普遍的留鳥，臺灣特有亞種；通常單獨在濃密矮叢或林下低枝間活動，吃森林底層的昆蟲等無脊椎動物，常把尾羽張成扇形高高舉起再慢慢放下。',
      layer: '地面及灌木草叢',
      photo: 'sp-white-tailed-robin',
      hotspots: HOTSPOTS.whiteTailedRobin,
      sources: [
        gwBirds('#白尾鴝'),
        { ...TAIEOL(75129), quote: '台灣分布於全島海拔 500 至 2,300m 山區。' },
        { ...TAIEOL(75129), quote: '每年3月中旬才有白尾鴝出現，至11月中旬又不見蹤影' },
        { ...TAIEOL(75129), quote: '通常單獨活動於濃密矮叢或林下低枝間。' },
        { ...TAIEOL(75129), quote: '常將尾羽張成扇形，高高舉起再緩緩放下' },
        taicol('Myiomela leucura'),
      ],
    },
    {
      id: 'whites-thrush',
      name: '白氏地鶇',
      scientificName: 'Zoothera aurea',
      kind: '鳥類',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: null, max: null, note: 'TaiEOL 只寫「台灣出現於中海拔以下地區」，沒有公尺數' },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」。臺灣普遍的冬候鳥，沒有繁殖紀錄；在闊葉林下層活動，常單獨安靜地在地面覓食，受到干擾就飛上附近的低枝。外形和虎斑地鶇非常相似。',
      layer: '地面及灌木草叢',
      photo: 'sp-whites-thrush',
      hotspots: HOTSPOTS.whitesThrush,
      sources: [
        gwBirds('#白氏地鶇'),
        { ...TAIEOL(243945), quote: '白氏地鶇在台灣為普遍的冬候鳥。' },
        { ...TAIEOL(243945), quote: '台灣出現於中海拔以下地區。' },
        { ...TAIEOL(243945), quote: '常單獨安靜的在地面覓食，遇干擾即就近飛上低枝' },
        { ...TAIEOL(243945), quote: '整體外形與虎斑地鶇十分相似' },
        taicol('Zoothera aurea'),
      ],
    },
    {
      id: 'grey-treepie',
      name: '樹鵲',
      scientificName: 'Dendrocitta formosae',
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: null, max: 2000, note: '平地到海拔 2,000 公尺左右（TaiEOL）' },
      ecology: '觀霧官方粉專列在「地面及灌木草叢」。臺灣普遍的留鳥、臺灣特有亞種；通常成小群活動，吃昆蟲、果實與種子，也會一起驅趕大冠鷲等可能的掠食者。',
      layer: '地面及灌木草叢',
      photo: 'sp-treepie',
      hotspots: HOTSPOTS.treepie,
      sources: [
        gwBirds('#樹鵲'),
        { ...TAIEOL(244868), quote: '台灣廣泛分布於平地至海拔 2,000m 左右的地區' },
        { ...TAIEOL(244868), quote: '以昆蟲、果實、種子等為主。' },
        { ...TAIEOL(244868), quote: '也會一起驅趕大冠鷲等可能的掠食者' },
        taicol('Dendrocitta formosae'),
      ],
    },
    {
      id: 'crested-serpent-eagle',
      name: '大冠鷲',
      scientificName: 'Spilornis cheela',
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: { min: null, max: 2000, note: '全島海拔 2,000 公尺以下，以低海拔山區為主；觀霧在分布上緣（TaiEOL）' },
      ecology: '觀霧官方粉專列在「高空飛羽」。又名蛇鵰，臺灣普遍的留鳥、臺灣特有亞種；天氣溫暖時喜歡長時間在空中盤旋，以蛇為主食，是臺灣日行性猛禽裡最愛鳴叫的一種。',
      layer: '高空飛羽',
      photo: 'sp-serpent-eagle',
      hotspots: HOTSPOTS.serpentEagle,
      sources: [
        gwBirds('#大冠鷲'),
        { ...TAIEOL(74043), quote: '臺灣廣泛分布於全島海拔2,000公尺以下的山地與丘陵' },
        { ...TAIEOL(74043), quote: '喜於天氣溫暖時長時間在空中盤旋' },
        { ...TAIEOL(74043), quote: '為臺灣日行性猛禽中最喜歡鳴叫的種類' },
        taicol('Spilornis cheela'),
      ],
    },
    {
      id: 'black-eagle-guanwu',
      name: '林鵰',
      scientificName: 'Ictinaetus malaiensis',
      kind: '鳥類',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: null,
      ecology: '觀霧官方粉專列在「高空飛羽」。雪霸處在雪見把林鵰列為猛禽中最珍貴的一種。',
      layer: '高空飛羽',
      photo: 'sp-black-eagle',
      hotspots: HOTSPOTS.blackEagle,
      sources: [gwBirds('#林鵰'), { url: X, quote: '屬瀕臨絕種保育類的林鵰最為珍貴' }, taicol('Ictinaetus malaiensis')],
    },
    {
      id: 'formosan-cypress',
      name: '紅檜',
      scientificName: 'Chamaecyparis formosensis',
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'EN', redListTw: null, note: '植物不適用野生動物保育等級' },
      elevation: { min: 800, max: 2900, note: '最旺盛的海拔約 1,300～2,100 公尺（林業試驗所）' },
      ecology: '檜山巨木群步道 2.8K 處有 5 棵千年紅檜，二號神木樹圍約 17.2 公尺最大。林業署把紅檜和觀霧山椒魚並列為觀霧的冰河期留存物種。',
      photo: 'sp-cypress',
      hotspots: HOTSPOTS.cypress,
      sources: [
        { url: GF, quote: '以二號神木樹圍最大，約17.2公尺' },
        { url: GF, quote: '冰河期留存物種有觀霧山椒魚、紅檜' },
        { url: TFRI_CYPRESS, quote: '為800~2900 m，最旺盛帶約為1300~2100 m', note: '林業試驗所' },
        taicol('Chamaecyparis formosensis'),
      ],
    },
    {
      id: 'devol-balsam',
      name: '棣慕華鳳仙花',
      scientificName: 'Impatiens devolii',
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: null, redListTw: 'NVU', note: '植物不適用野生動物保育等級' },
      elevation: { min: 2000, max: 2100, note: '《臺灣植物誌》；觀霧的標本採集海拔約 1,800～2,300 公尺' },
      ecology: '雪霸處指出觀霧的植物以臺灣檫樹、棣慕華鳳仙花最特別。成熟的果實一碰就裂開彈出種子；種小名紀念臺灣大學的棣慕華（Charles E. DeVol）。',
      photo: 'sp-balsam',
      hotspots: HOTSPOTS.balsam,
      sources: [
        { url: G, quote: '植物又以台灣檫樹、棣慕華鳳仙花最為特別' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/418', quote: '成熟的果實一觸即裂' },
        { url: 'https://tai2.ntu.edu.tw/species/429%20001%2002%200', quote: 'altitudes of 2,000–2,100 m', note: '臺灣大學植物標本館（臺灣植物誌）' },
        taicol('Impatiens devolii'),
      ],
    },
    /* ---- 2026/12/17 使用者給的觀霧名單補進來（在觀霧出現都要有雪霸處或林業署的原文） ---- */
    {
      id: 'eurasian-nuthatch',
      name: '茶腹鳾',
      scientificName: 'Sitta europaea',
      kind: '鳥類',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NNT' },
      elevation: { min: 1500, max: null, note: '全島海拔 1,500 公尺以上的中高海拔山區森林（TaiEOL）' },
      ecology: '林業署描寫觀霧的清晨：茶腹鳾倒吊的身影螺旋繞行樹幹間覓食。牠能在樹幹上垂直往上、往下走，沿著樹幹螺旋由下往上找蟲，到樹頂再飛到下一棵；偏好多大樹的老熟天然林。',
      photo: 'sp-nuthatch',
      hotspots: [
        { id: 'eyeline', x: 36, y: 44, part: '過眼線', note: '頭部有黑色過眼線，一路延伸到頸側。', source: { ...TAIEOL(75216), quote: '頭部有黑色過眼線，延伸至頸側' } },
        { id: 'bill', x: 30, y: 46, part: '喙', note: '喙尖細、黑色，下喙基部黃白色。', source: { ...TAIEOL(75216), quote: '喙尖細、黑色，下喙基部黃白色' } },
        { id: 'belly', x: 45, y: 50, part: '腹面', note: '腹面淡黃褐色，脇部和尾下覆羽栗褐色。', source: { ...TAIEOL(75216), quote: '腹面淡黃褐色，脇及尾下覆羽栗褐色' } },
      ],
      sources: [
        { url: GF, quote: '茶腹鳾倒吊的身影螺旋繞行樹幹間覓食' },
        { ...TAIEOL(75216), quote: '具有垂直向上及向下行走的能力' },
        { ...TAIEOL(75216), quote: '喜愛多大樹的老熟天然林' },
        { ...TAIEOL(75216), quote: '台灣分布於全島海拔 1,500m 以上的中高海拔山區森林' },
        taicol('Sitta europaea'),
      ],
    },
    {
      id: 'yellow-tit-guanwu',
      name: '黃山雀',
      scientificName: 'Machlolophus holsti',
      synonyms: ['Parus holsti'],
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: 2500, note: '主要在 1,000～2,500 公尺，最低記錄 700 公尺（TaiEOL）' },
      ecology: '雪霸處把黃山雀列為觀霧較特殊或常見的鳥類之一。臺灣特有種，在大樹的樹洞裡築巢繁殖。',
      photo: 'sp-yellow-tit',
      hotspots: HOTSPOTS.yellowTit,
      pairedWith: { id: 'yellow-tit', note: '雪見也有黃山雀：雪霸處的鳥類鳴聲調查記載雪見全區都有。' },
      sources: [
        { url: G, quote: '黃山雀、青背山雀、煤山雀' },
        { ...TAIEOL(73287), quote: '主要在海拔高度 1,000 至 2,500m 的範圍內' },
        { ...TAIEOL(73287), quote: '在大樹的洞中築巢繁殖' },
        taicol('Machlolophus holsti'),
      ],
    },
    {
      id: 'usnea',
      name: '松蘿',
      scientificName: 'Usnea spp.',
      kind: '地衣',
      status: { taiwan: null, iucn: null, redListTw: null, note: '松蘿是一群地衣（松蘿屬），原文沒有寫到種；不適用保育等級' },
      elevation: null,
      ecology: '雪霸處在觀霧掛鳥類巢箱做監測時發現，青背山雀主要用松蘿這種地衣當巢材，再用棉絮類的東西鋪在裡面；同樣住巢箱的棕面鶯則用樹葉、竹葉。',
      photo: 'sp-usnea',
      hotspots: [
        { id: 'hanging', x: 52, y: 56, part: '垂掛的松蘿', note: '松蘿是地衣，絲狀的植物體一叢叢垂掛在枝條上；青背山雀拿它來築巢。', source: { url: GW_NESTBOX, quote: '青背山雀主要以松蘿這種地衣做為主要巢材' } },
      ],
      sources: [
        { url: GW_NESTBOX, quote: '青背山雀主要以松蘿這種地衣做為主要巢材', note: '雪霸生態專欄〈觀霧地區鳥類巢箱監測概況〉' },
        { url: GW_NESTBOX, quote: '並以棉絮類物質做為內襯' },
        taicol('Usnea'),
      ],
    },
    {
      id: 'plagiogyria-euphlebia',
      name: '華中瘤足蕨',
      scientificName: 'Plagiogyria euphlebia',
      kind: '植物',
      status: { taiwan: null, iucn: null, redListTw: 'NLC', note: '植物不適用野生動物保育等級' },
      elevation: { min: null, max: null, note: '臺灣見於中海拔地區（TaiEOL）' },
      ecology: '雪霸處寫觀霧是典型的雲霧森林，終年濕潤、霧氣豐沛，除了檜木林也有豐富的蕨類，舉的例子就是臺灣瘤足蕨、華中瘤足蕨和稀子蕨。華中瘤足蕨的葉背和葉面同色，可以和葉背白色的臺灣瘤足蕨分開。',
      photo: 'sp-plagiogyria',
      hotspots: [
        { id: 'frond', x: 50, y: 56, part: '羽片', note: '羽片有小葉柄，葉背和葉面同一個顏色（臺灣瘤足蕨的葉背是白色）。', source: { ...TAIEOL(36518), quote: '具小葉柄，葉背和葉面同色' } },
      ],
      sources: [
        { url: G, quote: '臺灣瘤足蕨、華中瘤足蕨與稀子蕨等' },
        { url: G, quote: '典型的雲霧森林' },
        { ...TAIEOL(36518), quote: '頂羽片基部有1~2對裂片' },
        { ...TAIEOL(36520), quote: '葉背白色' },
        taicol('Plagiogyria euphlebia'),
      ],
    },
    {
      id: 'amauropelta-beddomei',
      name: '縮羽金星蕨',
      scientificName: 'Amauropelta beddomei',
      synonyms: ['Parathelypteris beddomei', 'Thelypteris beddomei'],
      kind: '植物',
      status: { taiwan: null, iucn: null, redListTw: 'NLC', note: 'TaiCOL 現用名「縮羽泛美金星蕨」；植物不適用野生動物保育等級' },
      elevation: null,
      ecology: '雪霸處 2020 年端午走讀檜山巨木步道的活動新聞，附了一張樂山林道的縮羽金星蕨照片（就是這張）。辨識重點：有長走莖和短直立莖，羽片往下逐漸縮短成耳狀，「縮羽」就是這個意思。',
      photo: 'sp-thelypteris',
      hotspots: [
        { id: 'frond', x: 52, y: 42, part: '羽片', note: '羽片往葉片基部方向逐漸縮短成耳狀。', source: { ...TAIEOL(36832), quote: '羽片向下逐漸短縮耳狀' } },
      ],
      sources: [
        { url: `${SPNP_NEWS}2527`, quote: '樂山林道-縮羽金星蕨', note: '雪霸處新聞〈端午走讀觀霧步道趣〉的照片說明' },
        { ...TAIEOL(36832), quote: '有長走莖及短直立莖' },
        taicol('Amauropelta beddomei'),
      ],
    },
    {
      id: 'gentiana-arisanensis',
      name: '阿里山龍膽',
      scientificName: 'Gentiana arisanensis',
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: null, redListTw: 'NLC', note: '植物不適用野生動物保育等級' },
      elevation: { min: null, max: null, note: '臺灣特產，中高海拔以上向陽處（TaiEOL）' },
      ecology: '雪霸處介紹觀霧值得欣賞的原生植物時，說阿里山龍膽「花精緻小巧」。植株只有 3～5 公分高，開花時才長到 13 公分，花單生在枝頂，喜歡向陽的地方。',
      photo: 'sp-gentian',
      hotspots: [
        { id: 'flower', x: 40, y: 47, part: '花', note: '花單獨一朵開在枝條頂端。', source: { ...TAIEOL(42352), quote: '花單生枝頂' } },
        { id: 'leaf', x: 68, y: 82, part: '葉', note: '葉片向內摺、卵形，密生在莖上，先端漸尖像芒刺。', source: { ...TAIEOL(42352), quote: '葉內摺，卵形，密生莖上，芒刺狀漸尖頭' } },
      ],
      sources: [
        { url: GW_ALIEN, quote: '花精緻小巧的阿里山龍膽' },
        { ...TAIEOL(42352), quote: '高3-5 cm，花時高至13 cm' },
        { ...TAIEOL(42352), quote: '特產中高海拔以上向陽處' },
        taicol('Gentiana arisanensis'),
      ],
    },
    {
      id: 'dianthus-longicalyx',
      name: '長萼瞿麥',
      scientificName: 'Dianthus longicalyx',
      synonyms: ['Dianthus superbus var. longicalycinus'],
      kind: '植物',
      status: { taiwan: null, iucn: null, redListTw: 'NLC', note: '植物不適用野生動物保育等級' },
      elevation: { min: null, max: null, note: '全省中海拔河床地及裸露岩石區（TaiEOL）' },
      ecology: '雪霸處介紹觀霧值得欣賞的原生植物時，說長萼瞿麥「花色艷麗」。名字裡的「長萼」指萼片很長，有 3～4 公分；常長在中海拔的河床地和裸露的岩石區。（照片是臺北花博的栽培植株。）',
      photo: 'sp-dianthus',
      hotspots: [
        { id: 'petal', x: 37, y: 45, part: '花瓣', note: '花瓣先端裂成長長的緣毛狀，白色到粉紅色。', source: { ...TAIEOL(48080), quote: '先端長緣毛狀，白色至粉紅色' } },
        { id: 'leaf', x: 15, y: 28, part: '葉', note: '葉片線形到線狀披針形，沒有毛。', source: { ...TAIEOL(48080), quote: '葉線形至線狀披針形' } },
      ],
      sources: [
        { url: GW_ALIEN, quote: '花色艷麗的長萼瞿麥' },
        { ...TAIEOL(48080), quote: '萼片長3-4 cm' },
        { ...TAIEOL(48080), quote: '全省中海拔河床地及裸露岩石區' },
        taicol('Dianthus longicalyx'),
      ],
    },
    {
      id: 'viburnum-plicatum-formosanum',
      name: '臺灣蝴蝶戲珠花',
      scientificName: 'Viburnum plicatum var. formosanum',
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: null, redListTw: 'NNT', note: 'TaiCOL 中文名「台灣蝴蝶花」；植物不適用野生動物保育等級' },
      elevation: { min: null, max: null, note: '中部及東部中海拔山區（TaiEOL）' },
      ecology: '雪霸處說臺灣蝴蝶戲珠花「瓣狀萼片鮮明」，是觀霧值得欣賞的原生植物；初夏在觀霧山椒魚生態中心就看得到盛開（這張照片就是雪霸處在那裡拍的）。花序外圍一圈白色的大花像停著的蝴蝶，中間是一粒粒小花苞。',
      photo: 'sp-butterfly-viburnum',
      hotspots: [
        { id: 'sterile', x: 51, y: 46, part: '外圍的白花', note: '花序外圍一圈白色的大花，雪霸處形容是「瓣狀萼片鮮明」。', source: { url: GW_ALIEN, quote: '瓣狀萼片鮮明的臺灣蝴蝶戲珠花' } },
        { id: 'leaf', x: 32, y: 59, part: '葉', note: '葉卵狀圓形到橢圓形，邊緣齒狀鋸齒，兩面有短毛。', source: { ...TAIEOL(48164), quote: '齒狀鋸齒緣，兩面被短毛' } },
      ],
      sources: [
        { url: `${SPNP_NEWS}2857`, quote: '山椒魚生態中心盛開的台灣蝴蝶戲珠花' },
        { url: GW_ALIEN, quote: '瓣狀萼片鮮明的臺灣蝴蝶戲珠花' },
        { ...TAIEOL(48164), quote: '分布於中部及東部中海拔山區' },
        taicol('Viburnum plicatum var. formosanum'),
      ],
    },
    {
      id: 'viburnum-sympodiale',
      name: '假繡球',
      scientificName: 'Viburnum sympodiale',
      kind: '植物',
      status: { taiwan: null, iucn: null, redListTw: 'NNT', note: '植物不適用野生動物保育等級' },
      elevation: { min: null, max: null, note: '全島中高海拔山區森林（TaiEOL）' },
      ecology: '雪霸處把假繡球和臺灣蝴蝶戲珠花並列，說兩者都「瓣狀萼片鮮明」，是觀霧值得欣賞的原生植物。花序四周有大型的白色不孕花，花後結紅色果實（照片是結果的樣子）。',
      photo: 'sp-viburnum-sympodiale',
      hotspots: [
        { id: 'fruit', x: 52, y: 55, part: '果實', note: '果實紅色。', source: { ...TAIEOL(41144), quote: '果紅色' } },
        { id: 'leaf', x: 44, y: 75, part: '葉', note: '葉闊卵形，先端銳尖、基部心形，邊緣鋸齒。', source: { ...TAIEOL(41144), quote: '先端銳尖，基部心形，鋸齒緣' } },
      ],
      sources: [
        { url: GW_ALIEN, quote: '瓣狀萼片鮮明的臺灣蝴蝶戲珠花、假繡球等' },
        { ...TAIEOL(41144), quote: '花序四周具大型白色之不孕性花' },
        { ...TAIEOL(41144), quote: '全島中高海拔山區森林中' },
        taicol('Viburnum sympodiale'),
      ],
    },
    {
      id: 'ilex-pedunculosa',
      name: '刻脈冬青',
      scientificName: 'Ilex pedunculosa',
      kind: '植物',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC', note: '植物不適用野生動物保育等級' },
      elevation: null,
      ecology: '雪霸處的植物資源頁寫刻脈冬青在觀霧遊憩區榛山步道的稜線上。常綠，葉薄革質而有光澤，紅果點綴在綠葉間，替中海拔的山林添了喜氣；葉背的小脈非常明顯。（照片攝於日本。）',
      photo: 'sp-ilex',
      hotspots: [
        { id: 'fruit', x: 36, y: 49, part: '紅果', note: '球形的紅色果實，點綴在綠葉間。', source: { url: GW_ILEX, quote: '其紅果點綴在綠叢間' } },
        { id: 'leaf', x: 40, y: 33, part: '葉', note: '葉薄革質而有光澤，全緣或只有前端有不明顯的鋸齒。', source: { url: GW_ILEX, quote: '葉薄革質而有光澤' } },
      ],
      sources: [
        { url: GW_ILEX, quote: '觀霧遊憩區榛山步道稜線上' },
        { ...TAIEOL(41045), quote: '下表面小脈極明顯' },
        taicol('Ilex pedunculosa'),
      ],
    },
  ],
  trails: [
    {
      id: 'zhenshan',
      name: '榛山步道',
      route: '大鹿林道西線入口 → 榛山北稜越嶺點 → 出口',
      lengthKm: 4.13,
      lengthScope: 'loop',
      difficulty: { level: 2, scale: 5 },
      duration: { text: '來回約 4 小時（含大鹿林道西線往返 4 公里）', minutes: 240 },
      note: '最高處是榛山北稜稜脊越嶺點，不是榛山山頂。出口海拔沒有官方數字，暫以入口海拔推估。',
      profile: profile([
        { km: 0, elevation: 1900, label: '步道入口' },
        { km: 0.6 },
        { km: 1.2 },
        { km: 1.75, elevation: 2350, label: '榛山北稜越嶺點' },
        { km: 2.3 },
        { km: 2.8 },
        { km: 3.3 },
        { km: 3.7 },
        { km: 4.0 },
        { km: 4.13, elevation: 1900, basis: 'derived', label: '出口' },
      ]),
      sources: [
        { url: G, quote: '步道全程為4,130公尺，但加上大鹿林道西線往返4公里的路程，來回約需4小時左右' },
        { url: G, quote: '右轉往榛山1,750公尺' },
        { url: GUANWU_LEAFLET, quote: '一路從海拔 1900 公尺登上海拔 2,350 公尺的榛山觀景台' },
        { url: GRADING, note: '8.2 公里來回、1 天、難度 2' },
      ],
    },
    {
      id: 'yunwu',
      name: '雲霧步道',
      route: '觀霧管理站 → 觀景平台',
      lengthKm: 0.848,
      lengthScope: 'one-way',
      difficulty: { level: 1, scale: 5 },
      duration: { text: '來回約 40 分鐘', minutes: 40 },
      note: '官方只公布海拔範圍 2,114～2,175 公尺，起訖哪一端較高未公布，剖面為示意。沿途有三處賞景平台。',
      profile: profile([
        { km: 0, elevation: 2114, basis: 'derived', label: '入口' },
        { km: 0.09 },
        { km: 0.19 },
        { km: 0.28 },
        { km: 0.38 },
        { km: 0.47 },
        { km: 0.57 },
        { km: 0.66 },
        { km: 0.76 },
        { km: 0.848, elevation: 2175, basis: 'derived', label: '觀景平台' },
      ]),
      sources: [
        { url: G, quote: '全長約848公尺，步行來回約需40分鐘' },
        { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP003', quote: '2114~2175公尺' },
        { url: GRADING, note: '觀霧管理站→觀景平台→觀霧管理站，1.6 公里、難度 1' },
      ],
    },
  ],
}

const XUEJIAN: Park = {
  id: 'xuejian',
  name: '雪見',
  fullName: '雪見遊憩區',
  en: 'Xuejian',
  keywords: ['闊葉森林', '大安溪谷', '泰雅文化'],
  tokens: { primary: '#233d2c', accent: '#b5894c', glowA: 'rgb(106 128 82 / 0.12)', glowB: 'rgb(181 137 76 / 0.1)' },
  photos: { hero: 'xuejian-daan-valley' },
  landscape: {
    photo: 'xuejian-holy-ridge',
    title: '聖稜線、大雪線與大安溪谷',
    text: '在雪見可以看到雄偉的聖稜線、大雪線兩條稜線，以及大安溪溪谷沿岸的風光；冬天有機會遠眺聖稜線的雪景。',
    source: { url: `${SPNP_NEWS}3559`, quote: '區內可見到雄偉峻峭的「聖稜線」、「大雪線」兩條壯麗稜線以及大安溪溪谷沿岸風光' },
  },
  verse: '溪谷深處　林語低迴',
  intro: {
    text: '雪見海拔介於 800 公尺至 2,100 多公尺，俯瞰大安溪谷。這裡已發現 25 種食蟲蝙蝠；北坑溪古道沿線春、夏兩季也有臺灣黑熊活動。東洗水山是雪見地區的最高山。',
    source: { url: X },
  },
  elevation: {
    min: 800,
    max: 2100,
    text: '海拔 800～2,100 多公尺',
    landmark: { name: '雪見遊客中心', elevation: 1877 },
    sources: [
      { url: X, quote: '海拔高度介於800公尺至2,100多公尺之間' },
      { url: X, quote: '雪見遊客中心標高約1,877公尺' },
    ],
  },
  climate: { annualMeanC: null, forestWeatherTitle: null, seasonal: null },
  ridge: {
    points: XUEJIAN_RIDGE,
    path: ridgePath(XUEJIAN_RIDGE),
    description: '闊葉林覆蓋的圓緩山稜，東洗水山為雪見地區最高山（示意剪影）',
    peaks: [
      { name: '東洗水山', elevation: 2248, x: 720, y: 82, source: { url: X, quote: '東洗水山標高2,248公尺，為雪見地區之最高山' } },
      { name: '北坑山', elevation: 2163, x: 1080, y: 112, source: { url: X, quote: '北坑山標高2,163公尺' } },
    ],
  },
  species: [
    {
      id: 'formosan-black-bear',
      name: '臺灣黑熊',
      scientificName: 'Ursus thibetanus formosanus',
      kind: '哺乳類',
      status: { taiwan: '一級', iucn: 'VU', redListTw: null, note: 'IUCN 為物種 Ursus thibetanus 的等級（亞種未個別評估）' },
      elevation: null,
      ecology: '臺灣特有亞種。官方記載北坑溪古道沿線春、夏兩季有臺灣黑熊活動。',
      photo: 'sp-black-bear',
      hotspots: HOTSPOTS.blackBear,
      sources: [{ url: X, quote: '春夏兩季亦有台灣黑熊在此活動' }, taicol('Ursus thibetanus formosanus')],
    },
    {
      id: 'black-eagle',
      name: '林鵰',
      scientificName: 'Ictinaetus malaiensis',
      kind: '鳥類',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null, note: '官網仍寫舊等級「瀕臨絕種」，現行為二級（珍貴稀有）' },
      elevation: null,
      ecology: '雪見地區猛禽中官方特別點名最為珍貴的物種。',
      photo: 'sp-black-eagle',
      hotspots: HOTSPOTS.blackEagle,
      sources: [{ url: X, quote: '屬瀕臨絕種保育類的林鵰最為珍貴' }, taicol('Ictinaetus malaiensis')],
    },
    {
      id: 'taiwan-yuhina-xuejian',
      name: '冠羽畫眉',
      scientificName: 'Yuhina brunneiceps',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 1200, max: 2800 },
      ecology: '雪霸處列為雪見全區前五種優勢鳥的第一名。常成小群，好幾對親鳥共組一群、共用一個巢；叫聲像「吐米酒－」。',
      photo: 'sp-yuhina',
      hotspots: HOTSPOTS.yuhina,
      sources: [
        { url: X, quote: '全區的前五種優勢鳥分別為冠羽畫眉、繡眼畫眉、山紅頭、黃胸藪眉(藪鳥)以及白耳畫眉' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/10', quote: '婉轉悅耳似「吐米酒－」圓潤之聲' },
        { ...TAIEOL(73458), quote: '多對親鳥共同組成一個群體，共用1巢' },
        { ...TAIEOL(73458), quote: '海拔 1,200 至2,800m' },
        taicol('Yuhina brunneiceps'),
      ],
    },
    {
      id: 'white-eared-sibia-xuejian',
      name: '白耳畫眉',
      scientificName: 'Heterophasia auricularis',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: 2400, note: '冬季會垂直遷移到海拔 300 公尺的丘陵（TaiEOL）' },
      ecology: '雪霸處列為雪見全區前五種優勢鳥之一，賞鳥季節以四到六月較佳。臺灣特有種，雜食，在樹上吃花蜜、果實與昆蟲；哨音似「飛、飛、飛呀－」。',
      photo: 'sp-sibia',
      hotspots: HOTSPOTS.sibia,
      sources: [
        { url: X, quote: '全區的前五種優勢鳥分別為冠羽畫眉、繡眼畫眉、山紅頭、黃胸藪眉(藪鳥)以及白耳畫眉' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/543', quote: '嘹亮悅耳似「飛、飛、飛呀－」之哨音' },
        { ...TAIEOL(73454), quote: '中海拔 1,000 至 2,400m 的闊葉樹林' },
        taicol('Heterophasia auricularis'),
      ],
    },
    {
      id: 'swinhoes-pheasant-xuejian',
      name: '藍腹鷴',
      scientificName: 'Lophura swinhoii',
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '二級', iucn: 'NT', redListTw: null },
      elevation: { min: 300, max: 2300 },
      ecology: '雪霸處說雪見的藍腹鷴有穩定的族群。臺灣特有種雉科鳥類，棲息於海拔 2,300 公尺以下闊葉林的底層。',
      photo: 'sp-pheasant',
      hotspots: HOTSPOTS.pheasant,
      sources: [
        { url: X, quote: '屬於珍貴稀有保育類的藍腹鷴與白喉笑鶇也有穩定之族群' },
        { ...TAIEOL(73078, 'TaiEOL 臺灣生命大百科（臺灣鳥類誌，顏重威）'), quote: '山丘300公尺至中山海拔高度2300公尺以下闊葉樹林' },
        taicol('Lophura swinhoii'),
      ],
    },
    {
      id: 'yellow-tit',
      name: '黃山雀',
      scientificName: 'Machlolophus holsti',
      synonyms: ['Parus holsti'],
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null },
      elevation: { min: 1000, max: 2500, note: '主要在 1,000～2,500 公尺，最低記錄 700 公尺（TaiEOL）' },
      ecology: '臺灣特有種。雪霸處委託的雪見鳥類鳴聲調查（2009）記載雪見全區都有，以司馬限林道 22.5K 到雪見遊客中心一帶的闊葉林較常見。常單獨或成對活動，也會和其他山雀、繡眼畫眉組成混合鳥群；在大樹的樹洞裡築巢。',
      photo: 'sp-yellow-tit',
      hotspots: HOTSPOTS.yellowTit,
      sources: [
        { ...XJ_BIRDSONG_2009, quote: '雪見全區都有分布，但以司馬限林道22.5k至雪見遊客中心一帶闊葉林中較常見' },
        { ...TAIEOL(73287), quote: '主要在海拔高度 1,000 至 2,500m 的範圍內' },
        { ...TAIEOL(73287), quote: '在大樹的洞中築巢繁殖' },
        taicol('Machlolophus holsti'),
      ],
    },
    {
      id: 'brown-wood-owl',
      name: '褐林鴞',
      scientificName: 'Strix leptogrammica caligata',
      kind: '鳥類',
      status: { taiwan: '二級', iucn: 'LC', redListTw: null, note: 'IUCN 為物種 Strix leptogrammica 的等級；臺灣是亞種 caligata' },
      elevation: { min: 300, max: 2000, note: '臺灣零散分布於 300～2,000 公尺的山區（TaiEOL）' },
      ecology: '臺灣第二大的貓頭鷹，夜行性，會避開人類干擾的區域；偏好吃飛鼠，親鳥在繁殖期帶回的食物約一半是飛鼠。幼鳥孵化後到 4 個月大前全身白羽。雪霸處粉專記載巡查人員在深山夜裡聽過牠的叫聲，也拍到親鳥與幼鳥同框；雪見方面，雪霸處委託的鳥類鳴聲調查（2009）記載以 22.5K 到雪見遊客中心一帶的闊葉林較常見，不過該報告的錄音紀錄都標示「疑似」。',
      photo: 'sp-wood-owl',
      hotspots: HOTSPOTS.woodOwl,
      sources: [
        { ...XJ_BIRDSONG_2009, quote: '雪見地區以22.5k至雪見遊客中心一帶闊葉林中比較常見' },
        { ...XJ_BIRDSONG_2009, quote: '褐林鴞疑似' },
        sheipaFb('牠是臺灣第二大的貓頭鷹-褐林鴞'),
        sheipaFb('褐林鴞親鳥與幼鳥同框的難得畫面'),
        sheipaFb('幼鳥孵化後到4個月前都是披著白羽'),
        nmnsOwl('親鳥在繁殖期間提供的食物中，約有一半是飛鼠'),
        spnpPage('birds/550', '春秋兩季常聞低沉'),
        { ...TAIEOL(75467), quote: '台灣零散分布於全島海拔 300 至 2,000 公尺的山區' },
        { ...TAIEOL(75467), quote: '以飛鼠為主食' },
        taicol('Strix leptogrammica caligata'),
      ],
    },
    {
      id: 'tailless-leaf-nosed-bat',
      name: '無尾葉鼻蝠',
      scientificName: 'Coelops frithii',
      kind: '哺乳類',
      status: { taiwan: '二級', iucn: 'NT', redListTw: null },
      elevation: null,
      ecology: '雪見已發現 25 種食蟲蝙蝠，無尾葉鼻蝠是其中唯一的保育類，棲息於人工或天然的隧道與洞穴。',
      photo: 'sp-leaf-nosed-bat',
      hotspots: HOTSPOTS.leafNosedBat,
      sources: [
        { url: X, quote: '已發現了有25種食蟲蝙蝠……唯一保育類的物種—無尾葉鼻蝠' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/484', quote: '棲息於人工或天然之隧道或洞穴中' },
        taicol('Coelops frithii'),
      ],
    },
    {
      id: 'reeves-muntjac',
      name: '山羌',
      scientificName: 'Muntiacus reevesi micrurus',
      kind: '哺乳類',
      endemic: '特有亞種',
      status: { taiwan: null, iucn: 'LC', redListTw: null, note: '2019 年 1 月 9 日起為一般類野生動物（雪霸處網頁仍標示舊等級）；IUCN 為物種 Muntiacus reevesi 的等級' },
      elevation: { min: null, max: 3000, note: 'TaiEOL：從低海拔山麓到海拔 3,000 公尺' },
      ecology: '臺灣鹿科動物中最小的一種。雪霸處記載北坑溪古道沿線有山羌活動；清晨、黃昏和夜晚出來覓食，叫聲像一連串短促的狗吠。',
      photo: 'sp-muntjac',
      hotspots: HOTSPOTS.muntjac,
      sources: [
        { url: X, quote: '北坑溪古道沿線以台灣野豬、台灣山羌' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/538', quote: '鳴聲似狗吠般的一連串短促叫聲' },
        { ...TAIEOL(75514), quote: '自低海拔山麓至海拔3,000公尺' },
        taicol('Muntiacus reevesi micrurus'),
      ],
    },
    {
      id: 'formosan-serow',
      name: '臺灣野山羊（長鬃山羊）',
      scientificName: 'Capricornis swinhoei',
      kind: '哺乳類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null },
      elevation: { min: null, max: 3500, note: '低海拔山麓到 3,500 公尺左右（TaiEOL）' },
      ecology: '臺灣特有種，也是臺灣唯一的牛科動物，雌雄都有一對終生不脫落的角。常出現在裸露岩石的崩塌地和陡峭山區，多單獨活動，清晨與黃昏最活躍。雪霸處記載雪見可見野山羊的活動痕跡，2020～2021 年的自動相機監測也持續拍到。',
      photo: 'sp-serow',
      hotspots: HOTSPOTS.serow,
      sources: [
        { url: X, quote: '可見台灣野山羊、台灣野豬、台灣山羌、台灣獼猴等動物痕跡' },
        { ...XJ_MAMMALS_2021, quote: '臺灣野山羊OI值分別為3.36及4.37' },
        spnpPage('mammals/540', '台灣產唯一牛科動物'),
        spnpPage('mammals/540', '常出現於裸露岩石崩塌處和險峻陡峭山區'),
        { ...TAIEOL(73527), quote: '從低海拔山麓起至海拔3,500 公尺左右之山區都可見到牠的蹤跡' },
        taicol('Capricornis swinhoei'),
      ],
    },
    {
      id: 'formosan-sambar',
      name: '臺灣水鹿',
      scientificName: 'Rusa unicolor swinhoii',
      kind: '哺乳類',
      endemic: '特有亞種',
      status: { taiwan: '三級', iucn: 'VU', redListTw: null, note: 'IUCN 為物種 Rusa unicolor 的等級（亞種未個別評估）' },
      elevation: { min: 1500, max: null, note: '主要分布在 1,500 公尺以上的原始森林與高山草原（TaiEOL）' },
      ecology: '臺灣最大的鹿科動物。雪霸處記載在雪見可以發現野外已少見的水鹿足印。高海拔以玉山箭竹、高山芒和紅毛杜鵑為主食，偏向白天活動、以晨昏為主。',
      photo: 'sp-sambar',
      hotspots: HOTSPOTS.sambar,
      sources: [
        { url: X, quote: '亦可發現目前野外已少見之台灣水鹿足印' },
        spnpPage('mammals/539', '水鹿為台灣最大鹿科動物'),
        spnpPage('mammals/539', '玉山箭竹、高山芒及紅毛杜鵑為主食'),
        { ...TAIEOL(75525), quote: '主要分布於海拔 1,500 公尺以上之原始森林與高山草原中' },
        taicol('Rusa unicolor swinhoii'),
      ],
    },
    {
      id: 'yellow-throated-marten',
      name: '黃喉貂',
      scientificName: 'Martes flavigula chrysospila',
      kind: '哺乳類',
      endemic: '特有亞種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: 'NVU', note: 'IUCN 為物種 Martes flavigula 的等級；臺灣紅皮書列為國家易危（NVU）' },
      elevation: { min: null, max: null, note: 'TaiEOL 兩位作者寫法不同：低海拔山麓到 2,000 公尺左右；或 300～3,900 公尺干擾較少的森林' },
      ecology: '臺灣特有亞種，日行性，常成對或以家族一起捕食，會合作獵捕山羌、山羊等較大的獵物。雪霸處委託的雪見調查（2019）在東洗水山登山口附近用自動相機拍到，是雪見過去沒有的紀錄，報告推測族群數量十分稀少。',
      photo: 'sp-marten',
      hotspots: HOTSPOTS.marten,
      sources: [
        { ...XJ_MAMMALS_2019, quote: '樣區三位在東水洗山登山口左方，共記拍攝15種動物包括台灣白喉噪鶥、黃喉貂等' },
        { ...XJ_MAMMALS_2019, quote: '黃喉貂與條紋松鼠都是過去所沒有發現的' },
        spnpPage('mammals/532', '常成對或以家族集體捕食'),
        { ...TAIEOL(75550), quote: '分布於全島低海拔山麓至海拔2,000公尺左右之森林中' },
        { ...TAIEOL(75550), quote: '主要分布於海拔300m到3,900m干擾較少的原始森林或人造林' },
        taicol('Martes flavigula chrysospila'),
      ],
    },
    {
      id: 'crab-eating-mongoose',
      name: '食蟹獴',
      scientificName: 'Urva urva formosana',
      synonyms: ['Herpestes urva formosanus'],
      kind: '哺乳類',
      endemic: '特有亞種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: null, note: 'IUCN 為物種 Urva urva 的等級（TaiCOL 中文名「棕簑貓」）' },
      elevation: { min: null, max: null, note: '主要分布在低至中海拔山區（TaiEOL）' },
      ecology: '臺灣特有亞種，從嘴角到肩膀有一道明顯的白紋。棲息在森林近溪流處，主要吃蟹、蝦等節肢動物和蝸牛、螺類。雪霸處委託的雪見調查（2019）在東洗水山登山口等多個樣區用自動相機拍到。',
      photo: 'sp-mongoose',
      hotspots: HOTSPOTS.mongoose,
      sources: [
        { ...XJ_MAMMALS_2019, quote: '樣區四位在東水洗山登山口右側，合計共拍攝12種物種，包括食蟹獴、黃鼠狼、白鼻心等' },
        spnpPage('mammals/531', '棲息在森林近溪流處'),
        { ...TAIEOL(75540), quote: '主要分布於低至中海拔山區' },
        taicol('Urva urva formosana'),
      ],
    },
    {
      id: 'white-faced-flying-squirrel',
      name: '白面鼯鼠',
      scientificName: 'Petaurista lena',
      synonyms: ['Petaurista alborufus lena'],
      kind: '哺乳類',
      endemic: '特有種',
      status: { taiwan: null, iucn: null, redListTw: null, note: 'TaiCOL 把臺灣族群列為特有種 Petaurista lena（非保育類）；IUCN 只評估 Petaurista alborufus（LC）' },
      elevation: null,
      ecology: '臺灣特有種，夜行性，白天在樹洞休息，傍晚才出來覓食，叫聲像尖銳清楚的口哨。雪霸處委託的雪見調查（2019）以自動相機拍到 12 張，報告認為雪見是白面鼯鼠的分布地區、但數量不多；2020～2021 年的監測中，牠是三種飛鼠裡拍到最多的。',
      photo: 'sp-flying-squirrel',
      hotspots: HOTSPOTS.flyingSquirrel,
      sources: [
        { ...XJ_MAMMALS_2019, quote: '自動相機共記錄12張有效照片，顯示雪見地區為白面鼯鼠分布地區，但數量應不多' },
        { ...XJ_MAMMALS_2021, quote: '3種飛鼠中以白面鼯鼠有最高的拍攝數及OI值' },
        spnpPage('mammals/526', '夜行性，白天休憩於樹洞中，傍晚始外出活動覓食'),
        spnpPage('mammals/526', '其叫聲似口哨尖銳清晰可辨'),
        taicol('Petaurista lena'),
      ],
    },
    {
      id: 'moltrecht-tree-frog',
      name: '莫氏樹蛙',
      scientificName: 'Zhangixalus moltrechti',
      synonyms: ['Rhacophorus moltrechti'],
      kind: '兩生類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: null },
      elevation: { min: null, max: 2500 },
      ecology: '雪霸處列出的雪見蛙類之一。喜歡山區的人工蓄水池和溝渠，把卵泡產在植物上、土裡或池壁。',
      photo: 'sp-treefrog',
      hotspots: HOTSPOTS.treefrog,
      sources: [
        { url: X, quote: '褐樹蛙、莫氏樹蛙及斯文豪氏蛙' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/455', quote: '廣泛分布在海拔2500公尺以下' },
        taicol('Zhangixalus moltrechti'),
      ],
    },
    {
      id: 'bufo-bankorensis',
      name: '盤古蟾蜍',
      scientificName: 'Bufo bankorensis',
      kind: '兩生類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 3000, note: '從平地到三千公尺的高山都有（TaiEOL）' },
      ecology: '雪霸處列出的雪見臺灣特有種之一。皮膚很粗、布滿疣粒，眼睛後面有耳後腺；在靜水池、水流緩慢的地方產卵，卵排成一串像念珠。',
      photo: 'sp-bufo',
      hotspots: [
        { id: 'parotoid', x: 50, y: 31, part: '耳後腺', note: '眼睛後方隆起的耳後腺，下方有深色寬帶延伸到體側。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/459', quote: '具耳後腺，全身表皮極粗並佈滿疣粒，耳後腺下方延伸到體側有深色寬帶' } },
        { id: 'warts', x: 37, y: 42, part: '疣粒', note: '全身表皮極粗，布滿疣粒。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/459', quote: '具耳後腺，全身表皮極粗並佈滿疣粒，耳後腺下方延伸到體側有深色寬帶' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/459', quote: '以靜水池、緩水域、靜水域為產卵場。卵成串念珠狀' },
        { ...TAIEOL(72050), quote: '從龜山島、平地到三千公尺的高山，都有牠們的蹤跡' },
        taicol('Bufo bankorensis'),
      ],
    },
    {
      id: 'kurixalus-idiootocus',
      name: '面天樹蛙',
      scientificName: 'Kurixalus idiootocus',
      kind: '兩生類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 2000 },
      ecology: '雪霸處列出的雪見臺灣特有種之一。背部有 X 或 H 形的深色斑紋，腋下有一對大黑斑；把卵產在地面、用腐葉蓋住。繁殖期很長，從二月到九月。',
      photo: 'sp-kurixalus',
      hotspots: [
        { id: 'pair', x: 55, y: 52, part: '抱接', note: '照片是一對正在抱接的面天樹蛙；繁殖期從二月到九月。', source: { ...TAIEOL(72116), quote: '面天樹蛙繁殖期從二月到九月，相當長' } },
        { id: 'back', x: 35, y: 46, part: '背部斑紋', note: '背部有 X 或 H 形的深色斑紋。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/454', quote: '背部具有X或H狀深色斑紋' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/454', quote: '將卵產在地表，以腐葉覆蓋' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/454', quote: '廣泛分布在海拔2000公尺以下的山區' },
        taicol('Kurixalus idiootocus'),
      ],
    },
    {
      id: 'buergeria-robusta',
      name: '褐樹蛙',
      scientificName: 'Buergeria robusta',
      kind: '兩生類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: null,
      ecology: '雪霸處列出的雪見臺灣特有種之一。外表粗壯，兩眼到吻端有淺色三角形斑紋，吸盤又大又明顯；平時棲息在河邊的樹上或石縫中，把卵產在溪流的石頭底下。',
      photo: 'sp-buergeria',
      hotspots: [
        { id: 'triangle', x: 43, y: 38, part: '三角形斑紋', note: '兩眼到吻端有一塊淺色三角形斑紋。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/452', quote: '兩眼至吻端具淺色三角形斑紋' } },
        { id: 'disc', x: 47, y: 62, part: '吸盤', note: '指端吸盤大而明顯。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/452', quote: '吸盤大而明顯' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/452', quote: '將卵產於溪流的石頭底下' },
        { ...TAIEOL(72126), quote: '平時喜歡棲息在河邊的樹上或石縫中' },
        taicol('Buergeria robusta'),
      ],
    },
    {
      id: 'odorrana-swinhoana',
      name: '斯文豪氏赤蛙',
      scientificName: 'Odorrana swinhoana',
      synonyms: ['斯文豪氏蛙'],
      kind: '兩生類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 2000 },
      ecology: '雪霸處寫作「斯文豪氏蛙」，列為雪見臺灣特有種之一。背部綠、褐交雜，鼓膜明顯；指趾細長、末端膨大成吸盤，棲息在山區的溪流、山澗與小瀑布。',
      photo: 'sp-odorrana',
      hotspots: [
        { id: 'tympanum', x: 49, y: 41, part: '鼓膜', note: '眼睛後方的鼓膜很明顯，黑色或褐色。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/457', quote: '鼓膜明顯為黑色或褐色' } },
        { id: 'back', x: 57, y: 37, part: '綠褐背部', note: '背部綠色、褐色交雜。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/457', quote: '背部綠、褐交雜' } },
        { id: 'toe', x: 53, y: 56, part: '吸盤', note: '指趾細長，末端膨大成吸盤。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/457', quote: '指趾細長且指趾端彭大呈吸盤狀' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/amphibians/457', quote: '棲息於山區內的溪流、山澗與小瀑布' },
        { ...TAIEOL(72100), quote: '廣泛棲息於全省二千公尺以下的山區溪流附近' },
        taicol('Odorrana swinhoana'),
      ],
    },
    {
      id: 'diploderma-brevipes',
      name: '短肢攀蜥',
      scientificName: 'Diploderma brevipes',
      synonyms: ['Japalura brevipes'],
      kind: '爬行類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'VU', redListTw: 'NLC' },
      elevation: { min: 1100, max: 2200 },
      ecology: '雪霸處列出的雪見臺灣特有種之一，分布在中央山脈沿線海拔 1,100～2,200 公尺。體色會隨環境改變，以綠色為主；雄蜥有明顯的鬣鱗與喉垂。常在天氣晴朗時出現在林道邊。',
      photo: 'sp-brevipes',
      hotspots: [
        { id: 'body', x: 57, y: 40, part: '綠色體背', note: '體背底色以綠色為主，可以變成暗色。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/reptiles/462', quote: '體背底色以綠色為主，可變為暗色型' } },
        { id: 'tail', x: 30, y: 65, part: '長尾', note: '尾長約為體長的 2 倍。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/reptiles/462', quote: '尾長約為體長2倍' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/reptiles/462', quote: '主要分布於中央山脈沿線海拔1100~2200公尺山區' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/reptiles/462', quote: '喜棲息於闊葉林及森林邊緣的樹幹、灌叢、草生地' },
        { ...TAIEOL(72200), quote: '常可於天氣晴朗時觀察到牠們出現在較空曠處，或是山區林道邊發現其蹤跡' },
        taicol('Diploderma brevipes'),
      ],
    },
    {
      id: 'swinhoe-japalura-xuejian',
      name: '斯文豪氏攀蜥（斯氏攀蜥）',
      scientificName: 'Diploderma swinhonis',
      synonyms: ['斯氏攀蜥', 'Japalura swinhonis'],
      kind: '爬行類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 1500, note: '雪霸處物種頁寫全島海拔 1,500 公尺以下；雪見官網仍列為當地特有種' },
      ecology: '雪霸處雪見官網寫作「斯氏攀蜥」，列為雪見臺灣特有種之一（TaiCOL：斯氏攀蜥是斯文豪氏攀蜥的別名）。雄蜥體側的黃綠色縱帶比雌蜥明顯，尾巴約佔全長三分之二。',
      photo: 'sp-swinhoe-lizard',
      hotspots: [
        { id: 'mouth', x: 18, y: 76, part: '口緣', note: '口腔外緣白色。', source: spnpPage('reptiles/464', '口腔外緣呈白色') },
        { id: 'stripe', x: 40, y: 66, part: '體側縱帶', note: '雄蜥體側的黃綠色縱帶比雌蜥明顯。', source: spnpPage('reptiles/464', '體側黃綠色縱帶較雌體明顯') },
        { id: 'tail', x: 74, y: 9, part: '長尾', note: '尾巴很長，約佔全長的三分之二。', source: spnpPage('reptiles/464', '尾長約佔全長三分之二') },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        spnpPage('reptiles/464', '廣布於全島海拔1500公尺以下之地區'),
        taicol('Diploderma swinhonis'),
      ],
    },
    {
      id: 'takydromus-formosanus',
      name: '臺灣草蜥',
      scientificName: 'Takydromus formosanus',
      kind: '爬行類',
      endemic: '特有種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 1500, note: 'TaiEOL：全島 1,500 公尺以下的低海拔山區；雪見官網列為當地特有種' },
      ecology: '雪霸處列出的雪見臺灣特有種之一。身形纖瘦細長，尾巴約是吻肛長的 2.5 倍；喜歡草生地、芒草區。',
      photo: 'sp-takydromus',
      hotspots: [
        { id: 'stripe', x: 55, y: 44, part: '體側縱帶', note: '眼下方的淺色區向後延伸到尾部，形成體側縱帶，長大後轉成黃綠色。', source: { ...TAIEOL(72445), quote: '此淺色區向後方延伸到尾部形成體側的縱帶' } },
        { id: 'tail', x: 85, y: 30, part: '長尾', note: '沒斷過的尾巴約是吻肛長的 2.5 倍。', source: { ...TAIEOL(72445), quote: '未斷尾的個體尾長約為吻肛長的2.5倍左右' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其中盤古蟾蜍、面天樹蛙、褐樹蛙、莫氏樹蛙及斯文豪氏蛙、短肢攀蜥、斯氏攀蜥、台灣草蜥8個種類屬於台灣特有種' },
        { ...TAIEOL(72445), quote: '臺灣草蜥主要棲息於草生地、芒草區' },
        { ...TAIEOL(72445), quote: '廣泛分布於臺灣本島1500公尺以下之低海拔山區' },
        taicol('Takydromus formosanus'),
      ],
    },
    {
      id: 'rufous-capped-babbler',
      name: '山紅頭',
      scientificName: 'Cyanoderma ruficeps praecognitum',
      synonyms: ['Stachyris ruficeps praecognita'],
      kind: '鳥類',
      endemic: '特有亞種',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 2500 },
      ecology: '雪霸處列為雪見全區前五種優勢鳥之一。全身大致橄欖褐色，額頭和頭頂栗紅色；不善飛行，只在灌叢間竄動，常常只聽到「嘟－嘟…」的鳴聲。',
      photo: 'sp-ruficeps',
      hotspots: [
        { id: 'crown', x: 62, y: 38, part: '栗紅頭頂', note: '額和頭頂栗赤色。', source: { ...TAIEOL(75316), quote: '額和頭頂栗赤色' } },
        { id: 'throat', x: 63, y: 48, part: '黃色喉部', note: '眼先和喉淡鮮黃色。', source: { ...TAIEOL(75316), quote: '眼先和喉淡鮮黃色' } },
        { id: 'back', x: 38, y: 48, part: '欖褐色背', note: '體背面、翼覆羽和尾羽欖褐色。', source: { ...TAIEOL(75316), quote: '體背面、翼覆羽和尾羽欖褐色' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '全區的前五種優勢鳥分別為冠羽畫眉、繡眼畫眉、山紅頭、黃胸藪眉(藪鳥)以及白耳畫眉' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/545', quote: '全身大致為橄欖褐色' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/545', quote: '大多只聞其「嘟－嘟‧‧‧」鳴唱聲難見其鳥' },
        { ...TAIEOL(75316), quote: '自平地丘陵地帶至海拔 2,500m高山的森林底層和叢藪都可見其蹤跡' },
        taicol('Cyanoderma ruficeps praecognitum'),
      ],
    },
    {
      id: 'steeres-liocichla-xuejian',
      name: '藪鳥（黃胸藪眉）',
      scientificName: 'Liocichla steerii',
      synonyms: ['黃胸藪眉'],
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: 1000, max: 2800 },
      ecology: '雪霸處列為雪見全區前五種優勢鳥之一（官網寫作「黃胸藪眉(藪鳥)」）。雄鳥常發出嘹亮的「急－救兒」，雌鳥回應「濟！濟！」，形成二重唱。',
      photo: 'sp-liocichla',
      hotspots: HOTSPOTS.liocichla,
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '全區的前五種優勢鳥分別為冠羽畫眉、繡眼畫眉、山紅頭、黃胸藪眉(藪鳥)以及白耳畫眉' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/542', quote: '雄鳥常發出嘹亮之「急－救兒」叫聲，雌鳥回應「濟！濟！」而形成二重唱' },
        { ...TAIEOL(73444), quote: '棲息於中海拔山區 1,000m 至2,800m 闊葉樹林' },
        taicol('Liocichla steerii'),
      ],
    },
    {
      id: 'rufous-faced-warbler',
      name: '棕面鶯',
      scientificName: 'Abroscopus albogularis fulvifacies',
      kind: '鳥類',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: 500, max: 2300 },
      ecology: '雪霸處委託的鳴聲調查把棕面鶯列在雪見遊客中心一帶。臉是棕色，翼、背和尾黃綠色；會利用人工巢箱繁殖，叫聲像鈴鐺。',
      photo: 'sp-abroscopus',
      hotspots: [
        { id: 'face', x: 39, y: 50, part: '棕色臉', note: '額和臉部是明亮的紅棕色。', source: { ...TAIEOL(75266), quote: '額及臉部為明亮的紅棕色' } },
        { id: 'crown', x: 41, y: 45, part: '黑色側冠紋', note: '頭頂兩側各有一條黑色側冠紋。', source: { ...TAIEOL(75266), quote: '兩側各有一條黑色側冠紋' } },
        { id: 'belly', x: 55, y: 60, part: '白色腹部', note: '胸腹部白色。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/547', quote: '棕色臉部，翼、背及尾大致為黃綠色，胸腹部白色' } },
      ],
      sources: [
        { ...XJ_BIRDSONG_2009, quote: '遊客中心一帶：繡眼畫眉、棕面鶯、藪鳥、冠羽畫眉' },
        { url: 'https://www.spnp.gov.tw/ch/florafauna/birds/547', quote: '也會利用人工巢箱繁殖。鳴聲如鈴鐺般' },
        { ...TAIEOL(75266), quote: '台灣分布於全島海拔 500 至 2,300m 的山區' },
        taicol('Abroscopus albogularis fulvifacies'),
      ],
    },
    {
      id: 'taiwan-hill-partridge',
      name: '深山竹雞（臺灣山鷓鴣）',
      scientificName: 'Arborophila crudigularis',
      synonyms: ['臺灣山鷓鴣'],
      kind: '鳥類',
      endemic: '特有種',
      status: { taiwan: '三級', iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: 300, max: 2300 },
      ecology: '雪霸處委託的自動相機調查在雪見拍到深山竹雞 170 張有效照片，牠跟藍腹鷴一樣比較偏好靠近林道的環境。住在原始闊葉林的底層；喉和前頸白色，背部有黑色橫斑。',
      photo: 'sp-hill-partridge',
      hotspots: [
        { id: 'throat', x: 63, y: 18, part: '白色喉部', note: '喉、前頸白色，頸側黑白栗三色混雜成頸輪。', source: { ...TAIEOL(73070), quote: '喉、前頸白色，頸側黑、白、栗三色混雜形成頸輪' } },
        { id: 'back', x: 30, y: 50, part: '黑色橫斑', note: '背面橄欖褐色，每片羽毛有寬窄不等的黑色橫斑。', source: { ...TAIEOL(73070), quote: '背面呈橄欖褐色，各羽有寬窄不等的黑色橫斑' } },
      ],
      sources: [
        { ...XJ_MAMMALS_2019, quote: '深山竹雞共拍攝 170 張有效照片' },
        { ...XJ_MAMMALS_2019, quote: '深山竹雞較偏好近林道環境' },
        { ...TAIEOL(73070), quote: '棲息於中、低山區海拔300至2,300公尺原始闊葉樹林的底層' },
        taicol('Arborophila crudigularis'),
      ],
    },
    {
      id: 'zelkova-serrata',
      name: '臺灣櫸',
      scientificName: 'Zelkova serrata',
      synonyms: ['櫸', '櫸木'],
      kind: '植物',
      status: { taiwan: null, iucn: 'NT', redListTw: 'NLC' },
      elevation: { min: 300, max: 2500 },
      ecology: '雪霸處寫雪見的造林地多是日治時期和光復初期種的，樹種包括臺灣櫸。落葉大喬木，樹皮灰白色、片狀剝落；葉子略排成兩列，葉緣有粗鋸齒。',
      photo: 'sp-zelkova',
      hotspots: [
        { id: 'rows', x: 45, y: 50, part: '兩列排列', note: '葉互生，略呈兩列排列。', source: { url: 'https://www.maolin-nsa.gov.tw/zh-tw/column/4952/', quote: '葉互生，葉厚紙質，略呈2列狀排列' } },
        { id: 'serrate', x: 54, y: 68, part: '粗鋸齒', note: '葉先端漸尖，葉緣有粗鋸齒或尖狀鋸齒。', source: { url: 'https://www.maolin-nsa.gov.tw/zh-tw/column/4952/', quote: '葉緣有粗鋸齒或尖狀鋸齒' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '其植物種類包括台灣櫸、柳杉、香杉、台灣二葉松' },
        { url: 'https://www.maolin-nsa.gov.tw/zh-tw/column/4952/', quote: '台灣全島海拔300~2,500公尺中低海拔山區之闊葉林中' },
        { url: 'https://www.maolin-nsa.gov.tw/zh-tw/column/4952/', quote: '樹皮灰白色或灰褐色，呈不規則的片狀剝落' },
        taicol('Zelkova serrata'),
      ],
    },
    {
      id: 'acer-morrisonense',
      name: '臺灣紅榨槭',
      scientificName: 'Acer morrisonense',
      synonyms: ['Acer rubescens'],
      kind: '植物',
      endemic: '特有種',
      status: { taiwan: null, iucn: null, redListTw: 'NLC' },
      elevation: null,
      ecology: '雪霸處把臺灣紅榨槭列在雪見闊葉林的主要樹種裡；武陵七家灣溪也提到它是重要的紅葉植物，秋天把溪谷染成紅黃繽紛。',
      photo: 'sp-acer-morrisonense',
      hotspots: [
        { id: 'leaf', x: 57, y: 47, part: '紅葉', note: '秋天轉紅的葉子；雪霸處列為重要的紅葉或落果植物。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '都是優勢且重要的紅葉或落果植物' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '主要有紅檜、香杉、威氏粗榧、台灣紅榨槭、尖葉槭、青楓、栓皮櫟、楓香、台灣赤楊等' },
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area', quote: '在秋季時，各種植物會渲染出紅黃繽紛的色彩，十分美麗' },
        taicol('Acer morrisonense'),
      ],
    },
    {
      id: 'alnus-formosana',
      name: '臺灣赤楊',
      scientificName: 'Alnus formosana',
      kind: '植物',
      status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
      elevation: { min: null, max: 3000 },
      ecology: '雪霸處把臺灣赤楊列在雪見闊葉林的主要樹種裡。它是先驅樹種，喜歡陽光充足的開闊地，常長成純林；根部有根瘤菌。',
      photo: 'sp-alnus',
      hotspots: [
        { id: 'cone', x: 42, y: 24, part: '球果狀果序', note: '果序像小球果，小堅果有窄翅。', source: { ...TAIEOL(42087), quote: '果序呈球果狀；小堅果有狹翅' } },
        { id: 'leaf', x: 35, y: 80, part: '葉', note: '葉卵形或橢圓形。', source: { ...TAIEOL(42087), quote: '葉卵形或橢圓形' } },
      ],
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area', quote: '主要有紅檜、香杉、威氏粗榧、台灣紅榨槭、尖葉槭、青楓、栓皮櫟、楓香、台灣赤楊等' },
        { ...TAIEOL(42087), quote: '分佈於全島低海拔至3,000 公尺之 高山，生長於陽光充足之開闊地， 為一先驅樹種，常成純林' },
        taicol('Alnus formosana'),
      ],
    },
  ],
  trails: [
    {
      id: 'dongxishui',
      name: '東洗水山步道',
      route: '雪見遊客中心 → 司馬限林道 → 登山口 → 東洗水山',
      lengthKm: 4.6,
      lengthScope: 'one-way',
      difficulty: { level: 2, scale: 5 },
      duration: { text: '來回約 1 天；登山口至山頂來回約 1.5 小時', minutes: null },
      note: '前 3.8 公里為林道，登山口後的 800 公尺「全線幾近垂直陡升」（官方），登山口海拔未公布，剖面中段為內插推估，實際坡度集中在最後一段。',
      profile: profile([
        { km: 0, elevation: 1877, label: '雪見遊客中心' },
        { km: 0.5 },
        { km: 1.0 },
        { km: 1.6 },
        { km: 2.2 },
        { km: 2.8 },
        { km: 3.3 },
        { km: 3.8, label: '登山口（林道 27.5K）' },
        { km: 4.2 },
        { km: 4.6, elevation: 2248, label: '東洗水山' },
      ]),
      sources: [
        { url: X, quote: '全程4.6公里' },
        { url: X, quote: '單程800公尺……全線幾近垂直陡升……約需1.5小時可來回登山口' },
        { url: X, quote: '雪見遊客中心標高約1,877公尺' },
        { url: X, quote: '東洗水山標高2,248公尺，為雪見地區之最高山' },
        { url: GRADING, note: '9 公里來回、1 天、難度 2' },
      ],
    },
    {
      id: 'beikeng',
      name: '北坑山步道',
      route: '雪見遊客中心 → 司馬限林道 → 登山口 → 北坑山',
      lengthKm: 7.58,
      lengthScope: 'one-way',
      difficulty: { level: 2, scale: 5 },
      duration: { text: '來回約 1 天；登山口至山頂約 70 分鐘', minutes: null },
      note: '前 6.2 公里為林道，登山口海拔未公布，中途為內插推估。登山口後也可改走 1.59 公里的木馬道（約 40 分鐘）。',
      profile: profile([
        { km: 0, elevation: 1877, label: '雪見遊客中心' },
        { km: 0.8 },
        { km: 1.6 },
        { km: 2.4 },
        { km: 3.2 },
        { km: 4.0 },
        { km: 4.8 },
        { km: 6.2, label: '登山口（林道 29.9K）' },
        { km: 6.9 },
        { km: 7.58, elevation: 2163, label: '北坑山' },
      ]),
      sources: [
        { url: X, quote: '全程7.58公里或7.79公里' },
        { url: X, quote: '北坑山標高2,163公尺' },
        { url: GRADING, note: '14.6 公里來回、1 天、難度 2' },
      ],
    },
  ],
}

export const PARKS: readonly Park[] = [WULING, GUANWU, XUEJIAN]

export const PARK_BY_ID: Readonly<Record<ParkId, Park>> = { wuling: WULING, guanwu: GUANWU, xuejian: XUEJIAN }

export const DEFAULT_PARK: ParkId = 'wuling'

/** 三區所有已知海拔（遊憩區代表地點、剖面節點、山峰）的最低與最高，給海拔高度計定刻度 */
export const ELEVATION_SPAN = (() => {
  const all = PARKS.flatMap((p) => [
    p.elevation.landmark.elevation,
    ...p.trails.flatMap((t) => t.profile.map((n) => n.elevation)),
  ])
  return { min: Math.min(...all), max: Math.max(...all) }
})()

/** 出處的顯示名稱：有 note 用 note，沒有就依網域換成機關名稱 */
export function sourceLabel(src: Source): string {
  return src.note ?? sourceHost(src)
}

/** 出處網址 → 機關、網站名稱 */
export function sourceHost(src: Source): string {
  let host = ''
  try {
    host = new URL(src.url).hostname
  } catch {
    return src.url
  }
  if (host.endsWith('spnp.gov.tw')) return '雪霸國家公園管理處'
  if (host === 'recreation.forest.gov.tw') return '台灣山林悠遊網（林業及自然保育署）'
  if (host.endsWith('forest.gov.tw')) return '林業及自然保育署'
  if (host === 'npgis.nps.gov.tw') return '內政部國家公園署 生態旅遊地圖'
  if (host === 'taieol.tw') return 'TaiEOL 臺灣生命大百科'
  if (host.endsWith('nmns.edu.tw')) return '國立自然科學博物館'
  if (host.endsWith('tfri.gov.tw')) return '農業部林業試驗所'
  if (host === 'fishdb.sinica.edu.tw') return '中研院臺灣魚類資料庫'
  if (host.endsWith('taicol.tw')) return 'TaiCOL 臺灣物種名錄'
  return host
}

/** 用 id 找物種與它所在的園區（對照物種用）；找不到回 null */
export function findSpecies(id: string): { species: Species; park: Park } | null {
  for (const park of PARKS) {
    const species = park.species.find((s) => s.id === id)
    if (species) return { species, park }
  }
  return null
}
