/* =========================================================================
   雪霸三境資料：武陵、觀霧、雪見三個遊憩區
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
  kind: '魚類' | '鳥類' | '兩生類' | '昆蟲' | '植物' | '哺乳類'
  status: ConservationStatus
  /** 棲息海拔（公尺）；官方沒有就留 null */
  elevation: { min: number | null; max: number | null; note?: string } | null
  /** 生態解說（依出處整理的正式書面語） */
  ecology: string
  /** 物種照片（photos.ts）；hotspots 的座標是這張照片上的位置 */
  photo: PhotoId
  hotspots: readonly Hotspot[]
  sources: readonly Source[]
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
  /** 主色、強調色的中文名稱（對照表） */
  colorNames: { primary: string; accent: string }
  tokens: ThemeTokens
  /** 主視覺與第二張風景照（photos.ts） */
  photos: { hero: PhotoId; second: PhotoId | null }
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
  species: readonly [Species, Species, Species]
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
const taicol = (name: string): Source => ({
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

const TAIEOL = (page: number, note?: string): Source => ({ url: `https://taieol.tw/pages/${page}`, note: note ?? 'TaiEOL 臺灣生命大百科' })

const HOTSPOTS = {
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
      note: '頭頂有明顯的角羽（耳羽簇）突出，眼睛黃色。',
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
} satisfies Record<string, readonly Hotspot[]>

/* ---------- 三區資料 ---------- */

const WULING: Park = {
  id: 'wuling',
  name: '武陵',
  fullName: '武陵遊憩區',
  en: 'Wuling',
  keywords: ['七家灣溪', '櫻花鉤吻鮭', '秋楓'],
  colorNames: { primary: '深溪谷青綠', accent: '鮭魚紅／楓葉橘' },
  tokens: { primary: '#264e46', accent: '#c86d51', glowA: 'rgb(38 78 70 / 0.1)', glowB: 'rgb(200 109 81 / 0.09)' },
  photos: { hero: 'wuling-stream', second: 'wuling-autumn' },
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
      elevation: null,
      ecology: '臺灣特有種雉科鳥類。官方指出桃山瀑布步道是武陵最容易遇見藍腹鷴與白眉林鴝的地方。',
      photo: 'sp-pheasant',
      hotspots: HOTSPOTS.pheasant,
      sources: [{ url: W, quote: '這裡是武陵最容易看到白眉林鴝以及藍腹鷴的地方' }, taicol('Lophura swinhoii')],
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
  colorNames: { primary: '雲霧冷杉藍灰', accent: '薄霧銀藍' },
  tokens: { primary: '#3b4d59', accent: '#8fa3b0', glowA: 'rgb(59 77 89 / 0.1)', glowB: 'rgb(255 255 255 / 0.9)' },
  photos: { hero: 'guanwu-sea-of-clouds', second: 'guanwu-holy-ridge' },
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
      sources: [
        { url: G, quote: '最特殊的是台灣特有種列為國寶級的寬尾鳳蝶' },
        { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP003', quote: '唯一食草為台灣檫樹' },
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
      sources: [
        { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/449', quote: '其幼葉又為保育類寬尾鳳蝶的主要食餌來源' },
        taicol('Sassafras randaiense'),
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
  colorNames: { primary: '原始深林墨綠', accent: '樹皮暖赭石' },
  tokens: { primary: '#233d2c', accent: '#b5894c', glowA: 'rgb(106 128 82 / 0.12)', glowB: 'rgb(181 137 76 / 0.1)' },
  photos: { hero: 'xuejian-daan-valley', second: null },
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
  if (host === 'fishdb.sinica.edu.tw') return '中研院臺灣魚類資料庫'
  if (host.endsWith('taicol.tw')) return 'TaiCOL 臺灣物種名錄'
  return host
}
