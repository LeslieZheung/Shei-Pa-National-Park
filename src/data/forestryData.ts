/**
 * 森林與林業記憶（2026/12/15 使用者要求另做專區）。
 * 樹種草稿由 Gemini 初步篩選，使用者：「你這還是以林業署、雪霸國家公園等官方資料為主」——
 * 每一句事實都附官方原文（Fact.source.quote），查不到官方出處的草稿內容一律不放（測試擋沒有引句的事實）。
 * 紅檜、臺灣二葉松在「代表物種」也有，這裡從林業的角度寫，照片共用（speciesId 連回物種卡）。
 */
import type { PhotoId } from './photos'
import type { Hotspot, ParkId, Source } from './sheipaData'

export const FORESTRY_THEMES = {
  'giant-tree': { label: '巨木', en: 'Giant trees' },
  afforestation: { label: '人工造林', en: 'Afforestation' },
  'logging-history': { label: '伐木與林業轉型', en: 'Logging history' },
  'ecological-pillar': { label: '森林生態基石', en: 'Forest pillars' },
} as const
export type ForestryTheme = keyof typeof FORESTRY_THEMES
export const THEME_ORDER = Object.keys(FORESTRY_THEMES) as ForestryTheme[]

/** 一句事實＋它的官方原文 */
export type Fact = { text: string; source: Source & { quote: string } }

export type Tree = {
  id: string
  name: string
  /** 別名（官網、報告的其他寫法） */
  aka?: string[]
  scientificName: string
  synonyms?: string[]
  parks: ParkId[]
  themes: ForestryTheme[]
  /** 特有性（TaiCOL）：特有種／原生（非特有）／歸化 */
  origin: '特有種' | '原生' | '歸化'
  status: { iucn: string | null; redListTw: string | null; note?: string }
  elevation: Fact | null
  photo: PhotoId
  hotspots: Hotspot[]
  /** 每個園區在哪裡看得到（要有官方原文） */
  where: Partial<Record<ParkId, Fact>>
  /** 林業人文歷史 */
  history: Fact[]
  /** 植物學特徵 */
  botany: Fact[]
  /** 代表物種裡的同一種（有的話） */
  speciesId?: string
  sources: Source[]
}

// ── 出處 ─────────────────────────────────────────────
const W = 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area'
const G = 'https://www.spnp.gov.tw/ch/mountaininfo/guanwu-recreation-area'
const X = 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area'
const GF = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0200004'
const WF = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0300001'
const TFRI_CYPRESS =
  'https://ws.tfri.gov.tw/001/Upload/OldFile/files/06.105-18_%E8%87%BA%E7%81%A3%E6%AA%9C%E6%9C%A8%E4%B9%8B%E5%88%86%E5%B8%83%E8%88%87%E7%89%B9%E5%BE%B5%E6%AF%94%E8%BC%83_1797168401.pdf'
const TFRI_FIRE = 'https://ws.tfri.gov.tw/001/Upload/OldFile/files/%E5%B0%88%E9%A1%8C4-1856119730.pdf'
const XJ_BIGTREES = 'https://www.spnp.gov.tw/001/upload/438/relfile/12583/317854/98607e50-38ff-4582-8a3a-ec8a79ecbaa8.pdf'
const NT = (id: string) => `https://nativetree.forest.gov.tw/Tree/Info/${id}`
const taicol = (sci: string): Source => ({ url: `https://api.taicol.tw/v2/taxon?scientific_name=${encodeURIComponent(sci)}`, note: 'TaiCOL 臺灣物種名錄：特有性、IUCN、臺灣紅皮書' })

const f = (text: string, url: string, quote: string, note?: string): Fact => ({ text, source: { url, quote, ...(note ? { note } : {}) } })
const tfri = (text: string, quote: string) => f(text, TFRI_CYPRESS, quote, '林業試驗所〈臺灣檜木之分布與特徵比較〉')
const gf = (text: string, quote: string) => f(text, GF, quote)
const wf = (text: string, quote: string) => f(text, WF, quote)
const hs = (id: string, x: number, y: number, part: string, note: string, fact: Fact): Hotspot => ({ id, x, y, part, note, source: fact.source })
const bigTrees = (text: string, quote: string) => f(text, XJ_BIGTREES, quote, '雪霸處委託報告〈雪見遊憩區大徑木健康狀況及分布情形調查〉（2023）')

export const TREES: Tree[] = [
  {
    id: 'tree-formosan-cypress',
    name: '紅檜',
    scientificName: 'Chamaecyparis formosensis',
    parks: ['guanwu', 'xuejian'],
    themes: ['giant-tree', 'logging-history'],
    origin: '特有種',
    status: { iucn: 'EN', redListTw: 'NNT' },
    elevation: tfri('海拔 800～2,900 公尺，最旺盛的是 1,300～2,100 公尺；比臺灣扁柏稍低。', '紅檜分布海拔比臺灣扁柏稍低，為800~2900 m'),
    photo: 'sp-cypress',
    hotspots: [],
    where: {
      guanwu: f('檜山巨木群步道 2.8 公里處有 5 株千年紅檜，其中二號神木樹圍最大、約 17.2 公尺。', G, '步道2.8公里處有5株千年紅檜'),
      xuejian: f('雪見的闊葉林裡夾雜少數針葉樹，主要有紅檜、香杉。', X, '主要有紅檜、香杉、威氏粗榧'),
    },
    history: [
      gf('觀霧在 1940 年成為伐木林場，到 1980 年才結束營業（同一頁另一段寫 1984 年直營伐木結束）。', '1940年成為伐木林場，1980年才結束營業'),
      f('林務局從清泉土場開闢長 28 公里的大鹿林道通到觀霧。', G, '林務局自清泉土場闢建長達28公里的大鹿林道至觀霧'),
      f('檜山巨木群步道原本是早期伐木運材的台車道。', G, '步道原為早期伐木運材之台車道改設而成'),
      gf('五株千年紅檜裡，二號神木樹圍最大，約 17.2 公尺。', '以二號神木樹圍最大，約17.2公尺'),
    ],
    botany: [
      tfri('樹皮淡灰褐到紅褐色，比扁柏薄，縱向淺溝裂，俗稱「薄皮仔」。', '樹皮較薄縱向淺溝裂'),
      tfri('鱗葉先端尖銳，逆著摸會扎手（扁柏較鈍、不扎手）。', '先端尖銳，逆撫有刺手感'),
      tfri('巨木常因蓮根菌腐蝕而樹幹中空（扁柏則不易空心）。', '巨木常會因蓮根菌腐蝕'),
    ],
    speciesId: 'formosan-cypress',
    sources: [taicol('Chamaecyparis formosensis')],
  },
  {
    id: 'tree-taiwan-hinoki',
    name: '臺灣扁柏',
    aka: ['扁柏', '厚殼仔'],
    scientificName: 'Chamaecyparis obtusa var. formosana',
    synonyms: ['Chamaecyparis taiwanensis'],
    parks: ['guanwu'],
    themes: ['logging-history', 'giant-tree'],
    origin: '特有種',
    status: { iucn: 'VU', redListTw: 'NNT' },
    elevation: tfri('海拔 1,300～2,900 公尺，最旺盛的是 1,500～2,600 公尺；通常比紅檜略高。', '臺灣扁柏分布海拔為1300~2900 m'),
    photo: 'tree-hinoki',
    hotspots: [
      hs('bark', 52, 38, '樹皮', '紅褐到暗褐色，比紅檜厚，縱向淺裂或長條剝落，俗稱「厚殼仔」。', tfri('', '樹皮較厚縱向淺裂或長條剝落')),
      hs('trunk', 60, 70, '樹幹', '扁柏的樹幹不易空心；紅檜巨木則常因蓮根菌腐蝕而中空。', tfri('', '樹幹不易空心')),
    ],
    where: {
      guanwu: gf('檜山巨木群步道一帶主要的針葉樹是紅檜和扁柏；林業署也把臺灣扁柏列為觀霧的冰河期留存物種。', '主要的針葉樹種為紅檜及扁柏'),
    },
    history: [
      tfri('扁柏的價格比紅檜更高。', '其價格更高於紅檜'),
      tfri('臺灣光復後，檜木曾大量外銷。', '臺灣光復後大量外銷檜木'),
      gf('林業署把臺灣扁柏和紅檜、觀霧山椒魚、臺灣檫樹並列為觀霧的冰河期留存物種。', '觀霧地區可見的冰河期留存物種有觀霧山椒魚、紅檜、臺灣扁柏以及臺灣檫樹等'),
    ],
    botany: [
      tfri('樹皮紅褐到暗褐色，比紅檜厚，縱向淺裂或長條剝落，俗稱「厚殼仔」。', '樹皮較厚縱向淺裂或長條剝落'),
      tfri('鱗葉先端較鈍，逆著摸不扎手，葉背有白粉蠟。', '先端較鈍，逆撫不扎手，葉背有粉白蠟'),
      tfri('樹幹不易空心。', '樹幹不易空心'),
      wf('分布的海拔通常比紅檜略高。', '本種之海拔高度分佈通常較紅檜略高'),
    ],
    sources: [taicol('Chamaecyparis obtusa var. formosana')],
  },
  {
    id: 'tree-japanese-cedar',
    name: '柳杉',
    scientificName: 'Cryptomeria japonica',
    parks: ['guanwu', 'xuejian'],
    themes: ['afforestation'],
    origin: '歸化',
    status: { iucn: 'NT', redListTw: null, note: 'TaiCOL 列為歸化種（日治時期自日本引進造林）' },
    elevation: null,
    photo: 'tree-sugi',
    hotspots: [
      hs('trunk', 47, 40, '樹幹', '樹幹通直，高可達 40 公尺，曾是臺灣主要的人工造林樹種。', f('', 'https://www.forest.gov.tw/0005018', '樹幹通直，高可達40公尺', '林業及自然保育署')),
    ],
    where: {
      guanwu: f('觀霧的人工林以柳杉造林地為主。', G, '人工林以柳杉造林地為主。'),
      xuejian: f('東洗水山登山口（司馬限林道 27.5 公里）附近是柳杉造林地，部分混植香杉。', X, '登山口位於司馬限林道27.5公里處，附近為柳杉造林地及部份混植香杉造林'),
    },
    history: [
      f('臺灣科學化的人工造林從 1900 年代開始，引進在日本長年栽種成功的柳杉。', 'https://www.forest.gov.tw/MagazineFile/5063', '引進在日本長年栽種成功的代表樹種—柳杉', '林業及自然保育署《台灣林業》'),
      f('雪見的造林地多是日治時期與光復初期種的，樹種包括臺灣櫸、柳杉、香杉。', X, '多為日治時期及光復初期的產物，其植物種類包括台灣櫸、柳杉、香杉'),
      f('全臺柳杉人工林約占人工林總面積的一成三。', 'https://www.forest.gov.tw/MagazineFile/5824', '全台的柳杉人工林面積約佔人工林總面積的1成3', '林業及自然保育署《台灣林業》'),
    ],
    botany: [
      f('樹幹通直，高可達 40 公尺；臺灣的柳杉人工林目前多已成熟、甚至進入衰老階段。', 'https://www.forest.gov.tw/0005018', '樹幹通直，高可達40公尺', '林業及自然保育署'),
    ],
    sources: [taicol('Cryptomeria japonica')],
  },
  {
    id: 'tree-luanta-fir',
    name: '巒大杉',
    aka: ['香杉'],
    scientificName: 'Cunninghamia konishii',
    parks: ['wuling', 'guanwu', 'xuejian'],
    themes: ['afforestation', 'giant-tree'],
    origin: '特有種',
    status: { iucn: 'EN', redListTw: 'NVU' },
    elevation: f('海拔 1,300～2,800 公尺。', NT('53aaa1ae38304e19a809897d3de3903e'), '1300~2800公尺', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺'),
    photo: 'tree-luanta',
    hotspots: [
      hs('trunk', 51, 75, '樹幹', '巒大杉樹高 5～70 公尺，是臺灣最高大的樹種之一；照片中段的人是攀樹調查人員。', f('', NT('53aaa1ae38304e19a809897d3de3903e'), '5~70公尺', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺')),
    ],
    where: {
      wuling: f('武陵路底往桃山瀑布的步道沿線，有成片的巒大杉與臺灣杉造林地。', W, '武陵路底往桃山瀑布的步道沿線，就有成片巒大杉與臺灣杉的造林地。'),
      guanwu: gf('觀霧瀑布步道沿途可以看到香杉巨木。', '步道沿途可觀賞香杉巨木、人工針葉林、天然闊葉林'),
      xuejian: bigTrees('雪見遊憩區的大徑木調查記錄到 3 株巒大杉（香杉）。', '巒大杉（香杉）3株'),
    },
    history: [
      f('1907 年最早在南投縣信義鄉巒大山發現，因此命名巒大杉；木材芳香濃郁，又稱香杉。', 'https://www.forest.gov.tw/news/0073245', '最早為1907年最先在南投縣信義鄉', '林業及自然保育署 南投分署'),
      tfri('香杉和紅檜、扁柏、肖楠一樣含油量高，木材很能抗白蟻。', '紅檜、臺灣扁柏、臺灣肖楠以及香杉等含油量較高之木材都具有優良之抗白蟻性質'),
      f('近年的盜伐以牛樟、香杉為主，用來做培育樟芝的段木。', 'https://www.forest.gov.tw/forest-news/0063653', '盜伐樹種以用於培育樟芝段木的牛樟、香杉為主', '林業及自然保育署'),
    ],
    botany: [
      f('樹高 5～70 公尺，樹冠圓錐形；毬果約 2 公分，10～11 月成熟。', NT('53aaa1ae38304e19a809897d3de3903e'), '5~70公尺', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺'),
    ],
    sources: [taicol('Cunninghamia konishii')],
  },
  {
    id: 'tree-stout-camphor',
    name: '牛樟',
    scientificName: 'Camphora kanahirae',
    synonyms: ['Cinnamomum kanehirae'],
    parks: ['guanwu'],
    themes: ['logging-history'],
    origin: '特有種',
    status: { iucn: null, redListTw: 'NEN' },
    elevation: f('海拔 450～1,800 公尺。', 'https://theme.forest.gov.tw/forestplant/info/000004', '分布於海拔450~1800公尺之地', '林業及自然保育署'),
    photo: 'tree-kanehirae',
    hotspots: [
      hs('panicle', 58, 25, '花序', '頂生的圓錐花序，花期 4～5 月（照片攝於 5 月初）。', f('', NT('9ee2167d0c7c4f09adcb3528fc19e733'), '花序：圓錐花序,頂生', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺')),
      hs('leaf', 45, 52, '葉', '單葉互生，薄革質，深綠色。', f('', NT('9ee2167d0c7c4f09adcb3528fc19e733'), '質地：薄革質', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺')),
    ],
    where: {
      guanwu: f('觀霧常見的闊葉樹有樟科的紅楠、牛樟、霧社木薑子。', G, '常見的闊葉樹種有樟科的紅楠、牛樟、霧社木薑子'),
    },
    history: [
      f('牛樟可以提煉油脂，卻煉不出樟腦，所以早期被砍伐的情形比樟樹輕。', 'https://www.nmns.edu.tw/ch/exhibitions/galleries/botanical-garden/flowers/Theme-F00259/', '牛樟雖然可以用來提煉油脂，卻無法煉出樟腦', '國立自然科學博物館'),
      f('近年常有人只為了取得樹穴裡的牛樟芝，伐倒百年巨木。', 'https://www.forest.gov.tw/forest-news/0063653', '也常只為了取得樹穴中的牛樟芝或香杉芝而伐倒百年巨木', '林業及自然保育署'),
      f('牛樟是法定貴重木，可作為高價牛樟芝的培養基質。', NT('9ee2167d0c7c4f09adcb3528fc19e733'), '本種為法定貴重木', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺'),
    ],
    botany: [
      f('嫩葉是美麗的紫紅色。', 'https://www.nmns.edu.tw/ch/exhibitions/galleries/botanical-garden/flowers/Theme-F00259/', '美麗的紫紅色嫩葉', '國立自然科學博物館'),
    ],
    sources: [taicol('Camphora kanahirae')],
  },
  {
    id: 'tree-long-tailed-chinkapin',
    name: '長尾尖葉櫧',
    aka: ['長尾栲', '卡氏櫧'],
    scientificName: 'Castanopsis carlesii',
    synonyms: ['Castanopsis cuspidata var. carlesii'],
    parks: ['xuejian', 'guanwu'],
    themes: ['ecological-pillar'],
    origin: '原生',
    status: { iucn: 'LC', redListTw: 'NLC', note: '不是特有種（中國也有分布）' },
    elevation: f('海拔 300～2,000 公尺。', NT('35b3c75831ef43a1aba5967effc908ba'), '300~2000公尺', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺'),
    photo: 'tree-carlesii',
    hotspots: [
      hs('leaf', 54, 42, '葉', '單葉互生，革質，深綠色，四季常綠。', f('', NT('35b3c75831ef43a1aba5967effc908ba'), '質地：革質', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺')),
    ],
    where: {
      xuejian: bigTrees('雪見司馬限林道的步道區以長尾尖葉櫧占多數。', '以長尾尖葉櫧佔多數'),
      guanwu: f('觀霧常見的殼斗科樹種有卡氏櫧（即長尾尖葉櫧）、森氏櫟和狹葉高山櫟。', G, '與殼斗科的卡氏櫧、森氏櫟及狹葉高山櫟等'),
    },
    history: [],
    botany: [
      bigTrees('雪見是典型的臺灣中海拔闊葉樹樟櫟群叢，殼斗科是森林組成的主角之一。', '雪見遊憩區為典型之臺灣中海拔闊葉樹樟櫟群叢之森林組成'),
      f('常綠喬木，高 5～30 公尺，樹冠傘形；2～3 月開黃色穗狀花，堅果 10～12 月成熟。', NT('35b3c75831ef43a1aba5967effc908ba'), '5~30公尺', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺'),
    ],
    sources: [taicol('Castanopsis carlesii')],
  },
  {
    id: 'tree-taiwan-red-pine',
    name: '臺灣二葉松',
    scientificName: 'Pinus taiwanensis',
    parks: ['wuling', 'guanwu', 'xuejian'],
    themes: ['ecological-pillar'],
    origin: '特有種',
    status: { iucn: 'LC', redListTw: 'NLC' },
    elevation: f('海拔 750～3,000 公尺。', NT('d2b1556028f24bdbb362b3a012651af3'), '750~3000公尺', '林業及自然保育署 臺灣原生樹木推廣及媒合平臺'),
    photo: 'sp-pine',
    hotspots: [],
    where: {
      wuling: f('七家灣溪河岸有許多高聳孤立的臺灣二葉松、臺灣鐵杉。', W, '許多高聳孤立的臺灣二葉松、臺灣鐵杉、臺灣黃杉'),
      guanwu: f('觀霧天然林常見的針葉樹包括臺灣二葉松。', G, '臺灣二葉松、巒大杉及臺灣粗榧等'),
      xuejian: f('雪見的造林地樹種包括臺灣二葉松。', X, '台灣櫸、柳杉、香杉、台灣二葉松'),
    },
    history: [
      wf('武陵到梨山一帶是全臺森林火災發生頻率最高的區域。', '武陵至梨山一帶，是全台灣森林火災發生頻率最高的區域'),
      f('生態學家把臺灣二葉松林稱為「火燒適存植群」：樹皮很厚、不容易被燒死，森林火燒反而幫助它更新。', TFRI_FIRE, '火燒適存植群', '林業試驗所《林業研究專訊》'),
    ],
    botany: [
      wf('針葉 2 針一束，偶爾 3 針一束。', '２針一束，偶３針一束'),
      wf('樹皮灰褐色，縱向溝裂。', '樹皮灰褐色，縱向溝裂'),
      f('樹皮很厚，不容易被火燒死。', TFRI_FIRE, '樹皮很厚不易被燒死', '林業試驗所《林業研究專訊》'),
    ],
    speciesId: 'taiwan-red-pine',
    sources: [taicol('Pinus taiwanensis')],
  },
  {
    id: 'tree-taiwan-hemlock',
    name: '臺灣鐵杉',
    scientificName: 'Tsuga chinensis var. formosana',
    parks: ['wuling', 'guanwu'],
    themes: ['ecological-pillar'],
    origin: '特有種',
    status: { iucn: null, redListTw: 'NLC' },
    elevation: f('主要分布在海拔 2,000～3,000 公尺的山區。', 'https://kgonline.forest.gov.tw/introduction/index.php?parent_id=220', '主要分佈於海拔2,000-3,000公尺的山區', '林業及自然保育署'),
    photo: 'tree-hemlock',
    hotspots: [
      hs('crown', 35, 15, '樹冠', '枝椏伸展，形成傘形樹冠。', f('', 'https://kgonline.forest.gov.tw/introduction/index.php?parent_id=220', '形成優美的傘形樹冠', '林業及自然保育署')),
      hs('trunk', 48, 62, '樹幹', '喬木，高可達 50 公尺。', wf('', '喬木高可達50 m')),
    ],
    where: {
      wuling: f('七家灣溪河岸有許多高聳孤立的臺灣鐵杉。', W, '許多高聳孤立的臺灣二葉松、臺灣鐵杉、臺灣黃杉'),
      guanwu: f('觀霧天然林常見的針葉樹有紅檜、臺灣扁柏、臺灣鐵杉、臺灣黃杉。', G, '紅檜、臺灣扁柏、臺灣鐵杉、臺灣黃杉'),
    },
    history: [],
    botany: [
      wf('喬木，高可達 50 公尺。', '喬木高可達50 m'),
      f('樹冠枝椏伸展，形成優美的傘形樹冠。', 'https://kgonline.forest.gov.tw/introduction/index.php?parent_id=220', '形成優美的傘形樹冠', '林業及自然保育署'),
    ],
    sources: [taicol('Tsuga chinensis var. formosana')],
  },
]

/** 這一區有哪些樹（照 TREES 的順序） */
export function treesOf(park: ParkId) {
  return TREES.filter((t) => t.parks.includes(park))
}
