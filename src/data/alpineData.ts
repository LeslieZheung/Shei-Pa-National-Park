/* =========================================================================
   高海拔區（雪山、圈谷、翠池與整個雪霸的高山）資料
   -------------------------------------------------------------------------
   2026/12/17 使用者：高海拔獨立一區、從汶水連過去；要有整個雪霸代表性的高山與圈谷、山屋資料、
   特有地形介紹（冰斗圈谷形成三部曲）、即時的高山天氣。
   出處（每一句都要有原文）：
   - 雪霸處 地質資源〈雪山圈谷〉〈可愛的冰斗湖－翠池〉、生態專欄〈雪山高山氣象〉
   - 林業保育署 地景保育：雪山 1 號圈谷列冊追蹤資料（PDF）
   - 雪霸處委託研究《雪山圈谷群第四紀冰河遺跡研究（二）》（PDF）
   - 雪霸處八條登山路線頁：山名與標高
   - 臺灣登山申請一站式服務網〈雪霸宿營地查詢〉：山屋床位、海拔、座標（2026/12/17 讀取）
   學界看法照實寫：雪霸處的地質資源頁說臺灣的圈谷是否為冰斗地形「仍有許多疑點」，
   林業署的列冊資料與 1998 年起的雪霸處委託研究則確認雪山 1 號圈谷是末次冰期冰河作用的結果。
   ========================================================================= */
import type { Source } from './sheipaData.ts'
import type { PhotoId } from './photos.ts'
import { FOREST_CIRQUE } from './alpineSpecies.ts'

const SP = 'https://www.spnp.gov.tw/ch/'
const GEO = (id: number, quote: string, note: string): Source => ({ url: `${SP}titlelist/geological-resources/${id}`, quote, note })
const cirquePage = (q: string) => GEO(166, q, '雪霸處 地質資源：雪山圈谷')
const cuichiPage = (q: string) => GEO(165, q, '雪霸處 地質資源：可愛的冰斗湖－翠池')
const forest = (q: string): Source => ({ ...FOREST_CIRQUE, quote: q })
/** 雪霸處委託研究（2000 年前後，國立臺灣大學地理學研究所） */
const REPORT_URL =
  'https://ws.moi.gov.tw/Download.ashx?u=LzAwMS9VcGxvYWQvT2xkRmlsZV9TUE5QL1Jlc3VsdFJlcG9ydC%2Fpm6rlsbHlnIjosLfnvqTnrKzlm5vntIDlhrDmsrPpgbrot6HnoJTnqbbvvIjkuozvvIkucGRm&n=6Zuq5bGx5ZyI6LC3576k56ys5Zub57SA5Yaw5rKz6YG66Leh56CU56m277yI5LqM77yJLnBkZg%3D%3D&icon=.pdf'
const report = (q: string): Source => ({ url: REPORT_URL, quote: q, note: '雪霸處委託研究：雪山圈谷群第四紀冰河遺跡研究（二）' })
const climate = (q: string): Source => ({ url: `${SP}titlelist/conservation-column/1664`, quote: q, note: '雪霸生態專欄：雪山高山氣象' })
const route = (slug: string, quote: string): Source => ({ url: `${SP}mountaininfo/${slug}`, quote })
/** 臺灣登山申請一站式服務網：雪霸宿營地查詢（國家公園署） */
export const HUT_SOURCE_URL = 'https://hike.taiwan.gov.tw/bed_1.aspx'

export type AlpineFact = { text: string; source: Source }

/* ---------- 主視覺與開場 ---------- */

export const ALPINE = {
  name: '雪山・圈谷・翠池',
  en: 'Alpine Zone · Xueshan Massif',
  /** 雪山主峰標高（雪東線頁） */
  summit: { value: 3886, source: route('xueshan-main-peak-route', '雪山3886公尺') },
  intro: {
    text: '雪山主峰東北面的 1 號圈谷，是臺灣深度最大的冰斗：從主峰頂附近的 3,850 公尺高地落到 3,350 公尺的冰坎，落差將近 500 公尺。圈谷內冰斗、冰坎、冰磧壟、冰瀑崖、岩盆、冰蝕鞍部都看得到，是研究與保育的地景，也是一間大自然教室。',
    source: forest('是臺灣深度最大的冰斗'),
  },
  protect: {
    text: '整個 1 號圈谷都在雪霸國家公園的生態保護區內，進入要事先申請，依各山屋或營地的名額分配床位，名額滿了就拿不到入園證。',
    source: forest('全區亦位於雪霸國家公園生態保護區內'),
  },
} as const

/* ---------- 高山氣候：雪山圈谷氣象站（雪霸處 2009 年委託的整合研究設立，氣象由臺大負責） ---------- */

export type ClimateFact = { label: string; value: string; unit: string; fact: AlpineFact }

export const CLIMATE: readonly ClimateFact[] = [
  {
    label: '最低氣溫',
    value: '−11.1',
    unit: '°C',
    fact: { text: '圈谷氣象站 2011 年 2 月 2 日；那年到終雪日為止，氣溫在 0°C 以下（含）的日子共 79 天。', source: climate('2011年僅2011年2月2日出現攝氏零下11.1度低溫') },
  },
  {
    label: '極端風速',
    value: '31.6',
    unit: 'm/s',
    fact: { text: '圈谷氣象站 2010 年 1 月 3 日晚上 10 點半，換算約每小時 114 公里。', source: climate('2010年1月3日 22:30極端風速每秒高達31.6 公尺') },
  },
  {
    label: '積雪日數',
    value: '102',
    unit: '天',
    fact: { text: '圈谷站 2011 年雪季（2010/12/11 初雪到 2011/4/3 終雪）。', source: climate('圈谷站之降雪日數為37日、積雪日數達102日') },
  },
  {
    label: '平均相對濕度',
    value: '69.9',
    unit: '%',
    fact: { text: '比平地約 80% 還乾；低濕度讓三六九山莊一帶的林火跡地特別容易再起火。', source: climate('圈谷站為69.9%') },
  },
]

/* ---------- 冰斗圈谷形成三部曲（動態剖面的文字） ---------- */

export type CirqueStage = { id: 'ice' | 'retreat' | 'today'; step: string; title: string; en: string; points: readonly AlpineFact[] }

export const CIRQUE_STAGES: readonly CirqueStage[] = [
  {
    id: 'ice',
    step: '01',
    title: '冰期侵蝕',
    en: 'Glacial erosion',
    points: [
      { text: '末次冰期時，雪山主峰周圍的山谷積滿冰雪，冰河在冰斗裡旋轉滑動、往下挖蝕，挖出一階一階的冰坎；1 號圈谷裡共有 6 道冰坎。', source: forest('冰坎的成因，主要是受冰河的旋轉運動，向下挖蝕而成') },
      { text: '冰河夾帶大小混雜的岩屑，往同一個方向慢慢移動，在冰坎岩壁上磨出磨光面與平行的擦痕。戰後第一次記錄到的冰河擦痕，就在雪山主峰步道 9K 附近的冰坎上。', source: forest('這是戰後時期首次記錄到冰河擦痕') },
      { text: '冰太厚時溢過較低的稜線，把雪山主峰與北稜角之間磨成寬約 400 公尺、深約 70 公尺的 U 形冰蝕鞍部。', source: forest('該冰蝕啞口寬400公尺，深約70公尺') },
    ],
  },
  {
    id: 'retreat',
    step: '02',
    title: '冰河消退與碎石坡',
    en: 'Retreat & scree',
    points: [
      { text: '冰河退去，冰流推來的岩屑留成一道道冰磧壟：1 號圈谷共有 9 道，8 道側磧、1 道端磧。', source: forest('雪山1號圈谷內共有9道冰磧壟') },
      { text: '之後的寒凍風化讓岩石在原地崩裂，谷底與谷坡布滿碎石。翠池正後方的碎石坡，就是冰河離開雪山後崩裂的碎石堆。', source: cuichiPage('翠池正後方的碎石坡是冰河離開雪山後寒凍風化作用所崩裂的碎石堆') },
      { text: '研究報告的結論：圈谷群的谷坡布滿石流坡，表示這裡現在是「高山冰緣環境」。', source: report('明顯的指示出現代高山冰緣環境') },
    ],
  },
  {
    id: 'today',
    step: '03',
    title: '現今圈谷與高山水域',
    en: 'Cirques & tarns today',
    points: [
      { text: '冰坎後方的基岩窪地叫岩盆；地下水夠多、或流水被冰坎攔住，就成了冰斗湖。', source: forest('若地下水供應充足或地表流水被冰坎攔阻，可形成冰斗湖') },
      { text: '雪山西側 5 號、7 號圈谷的谷底各有一座：7 號是翠池，終年有水；5 號是上翠池，雨季才有水。', source: report('5號圈谷稱上翠池，雨季時才有水；7號圈谷稱翠池，終年有水') },
      { text: '今天的 1 號圈谷大約以海拔 3,600 公尺為界：以下是臺灣冷杉林，以上是玉山圓柏、玉山杜鵑灌叢與草本植物。', source: forest('大約以海拔高度3,600公尺為分界，以下為臺灣冷杉林') },
    ],
  },
]

/** 學界看法：照實並列，不寫成定論以外的東西 */
export const CIRQUE_DEBATE: readonly AlpineFact[] = [
  { text: '雪霸處地質資源頁：臺灣的圈谷是不是冰斗地形，仍有許多疑點等地球科學者澄清。', source: cirquePage('至於臺灣的圈谷是否為冰斗地形，仍有許多疑點待地球科學者研究澄清') },
  { text: '林業署列冊資料：1998 年起王鑫等人詳細調查，確認雪山 1 號圈谷是末次冰期冰河作用的結果。', source: forest('終於確認雪山1號圈谷是末次冰期冰河作用的結果') },
]

/* ---------- 代表性圈谷 ---------- */

export type Cirque = { id: string; name: string; figure: string; text: string; source: Source; photo: 'alpine-cirque' | 'alpine-cirque2' | 'alpine-cuichi' | null }

export const CIRQUES: readonly Cirque[] = [
  {
    id: 'no1',
    name: '雪山 1 號圈谷',
    figure: '長約 1,400 m・寬約 600 m',
    text: '在雪山主峰東北方，開口朝東北，最高處是主峰 3,886 公尺。雪霸處地質資源頁（引楊建夫 1996）寫長約 1,000 公尺、最低處約 3,500 公尺（出黑森林處）；林業署採楊建夫（2000），把最低點定在黑森林山屋舊址下方瀑布群上緣、約 3,350 公尺，量得長 1,400 公尺（並說早年依鹿野忠雄調查推估為 1,000 公尺）。',
    source: forest('長約 1,400 公尺，寬約 600 公尺'),
    photo: 'alpine-cirque',
  },
  {
    id: 'no2',
    name: '雪山 2 號圈谷',
    figure: '最低處約 3,630 m',
    text: '在北稜角正北側，開口朝北，長約 600、寬約 400 公尺，是臺灣位置最高的高山圈谷。長短軸比 1.5，比 1 號圈谷圓潤，形狀更像冰斗。',
    source: cirquePage('是台灣高度最高的高山圈谷'),
    photo: 'alpine-cirque2',
  },
  {
    id: 'cuichi',
    name: '翠池（7 號圈谷）',
    figure: '海拔 3,520 m',
    text: '雪山主峰西稜碎石坡下約 1 公里、雪山溪的源頭，是臺灣海拔最高的高山湖泊。長寬都不到 30 公尺，周圍是臺灣最大的玉山圓柏喬木純林。',
    source: cuichiPage('是台灣海拔最高的高山湖泊'),
    photo: 'alpine-cuichi',
  },
]

/* ---------- 雪霸代表性高山（山名與標高照雪霸處各路線頁） ---------- */

export type AlpineRoute = {
  slug: string
  name: string
  /** 路線頁的標高字樣（原文） */
  peaks: readonly { name: string; elevation: number; quote: string }[]
  /** 沿線山屋：路線頁沒有逐一列出，依山屋位置推定（2026/12/17 專家複查後改註；名稱要在 HUTS 裡） */
  huts: readonly string[]
}

export const ROUTES: readonly AlpineRoute[] = [
  {
    slug: 'xueshan-main-peak-route',
    name: '雪山主東峰線',
    peaks: [
      { name: '雪山主峰', elevation: 3886, quote: '雪山3886公尺' },
      { name: '雪山北峰', elevation: 3703, quote: '雪山北峰3703公尺' },
      { name: '雪山東峰', elevation: 3201, quote: '雪山東峰3201公尺' },
    ],
    huts: ['七卡山莊'],
  },
  {
    slug: 'holy-ridge-route',
    name: '聖稜線',
    peaks: [{ name: '雪山北峰', elevation: 3703, quote: '雪山北峰3703公尺' }],
    huts: ['九九山莊', '霸南山屋', '素密達山屋', '雪北山屋', '七卡山莊'],
  },
  {
    slug: 'dabajian-route',
    name: '大霸尖山線',
    peaks: [
      { name: '大霸尖山', elevation: 3492, quote: '大霸尖山3492公尺' },
      { name: '小霸尖山', elevation: 3418, quote: '小霸尖山3418公尺' },
      { name: '伊澤山', elevation: 3297, quote: '伊澤山3297公尺' },
      { name: '加利山', elevation: 3112, quote: '加利山3112公尺' },
    ],
    huts: ['九九山莊', '中霸山屋'],
  },
  {
    slug: 'wuling-four-beauties-route',
    name: '武陵四秀',
    peaks: [
      { name: '品田山', elevation: 3524, quote: '品田山3524公尺' },
      { name: '池有山', elevation: 3303, quote: '池有山3303公尺' },
      { name: '桃山', elevation: 3325, quote: '池有山(3,303公尺)、桃山(3,325公尺)與喀拉業山(3,133公尺)' },
      { name: '喀拉業山', elevation: 3133, quote: '喀拉業山3133公尺' },
    ],
    huts: ['新達山屋', '桃山山屋'],
  },
  {
    slug: 'xuejian-route',
    name: '大小劍線',
    peaks: [
      { name: '大劍山', elevation: 3594, quote: '大劍山3594公尺' },
      { name: '佳陽山', elevation: 3314, quote: '佳陽山3314公尺' },
      { name: '劍山（小劍山）', elevation: 3253, quote: '劍山(小劍山)3253公尺' },
    ],
    huts: [],
  },
  {
    slug: 'xueshan-west-ridge-route',
    name: '雪山西稜',
    peaks: [
      { name: '大雪山', elevation: 3530, quote: '大雪山3530公尺' },
      { name: '頭鷹山', elevation: 3510, quote: '頭鷹山3510公尺' },
      { name: '火石山', elevation: 3310, quote: '火石山3310公尺' },
      { name: '中雪山', elevation: 3173, quote: '中雪山3173公尺' },
    ],
    huts: ['翠池山屋', '七卡山莊'],
  },
  {
    slug: 'zhijiayang-route',
    name: '志佳陽線',
    peaks: [{ name: '志佳陽大山', elevation: 3289, quote: '志佳陽大山3289公尺' }],
    huts: ['七卡山莊'],
  },
]

export const routeSource = (r: AlpineRoute, quote: string) => route(r.slug, quote)

/* ---------- 山屋（床位、海拔、座標：臺灣登山申請一站式服務網〈雪霸宿營地查詢〉，2026/12/17 讀取） ---------- */

export type Hut = {
  name: string
  /** 山屋床位（平日、假日相同） */
  beds: number
  elevation: number
  lon: number
  lat: number
  /** 原文摘句（海拔那一句；床位在同一列的表格裡） */
  quote: string
  /** 目前停止申請、整修中等（原文） */
  notice?: string
  /** 落成（啟用、重建）年份：只放官方原文查得到的；沒有＝圖卡寫「待查證」 */
  built?: { year: number; label: string; text: string; source: Source }
  /** 圖卡照片（photos.ts 的 id） */
  photo?: PhotoId
}

export const HUTS: readonly Hut[] = [
  { name: '七卡山莊', beds: 106, elevation: 2510, lon: 121.286072, lat: 24.383429, quote: '海拔:2510M。 穩定水源及太陽能照明。' },
  { name: '三六九山莊', beds: 106, elevation: 3150, lon: 121.254574, lat: 24.392298, quote: '海拔:3150M。', notice: '本處為興建三六九山莊，於112年5月20日起停止三六九山莊之申請。', built: { year: 1969, label: '興建', text: '民國 58 年興建；目前改建中。', source: { url: 'https://ws.moi.gov.tw/001/Upload/438/relfile/12582/313018/93d35a8f-05d2-4e5f-a411-b9c4a662bb65.pdf', quote: '此山莊興建於民國 58 年，山莊床位編號總共有 132 號' } } },
  { name: '翠池山屋', beds: 12, elevation: 3510, lon: 121.222801, lat: 24.385388, quote: '海拔:3510M。 有翠池水源可使用' },
  { name: '雪北山屋', beds: 25, elevation: 3595, lon: 121.242809, lat: 24.411513, quote: '海拔:3595M。' },
  { name: '素密達山屋', beds: 24, elevation: 3485, lon: 121.250721, lat: 24.423256, quote: '海拔:3485M。' },
  { name: '霸南山屋', beds: 15, elevation: 3105, lon: 121.260944, lat: 24.450776, quote: '海拔:3105M。', built: { year: 2012, label: '新址完工', text: '2012 年 7 月 15 日新址山屋完工。', source: { url: 'https://nppw.nps.gov.tw/excellent-engineering-case/detail?id=9', quote: '完工時間 2012年7月15日' } } },
  { name: '中霸山屋', beds: 12, elevation: 3295, lon: 121.251286, lat: 24.464724, quote: '海拔:3295M。' },
  { name: '九九山莊', beds: 70, elevation: 2699, lon: 121.208353, lat: 24.468835, quote: '海拔:2699M。', notice: '配合林保署新竹分署辦理「九九山莊建物及設施整體改善工程」，調整入園申請及住宿容宿量。', built: { year: 1971, label: '開始興建', text: '民國 60 年起興建，之後陸續整建。', source: { url: 'https://99online.forest.gov.tw/basic/?mode=detail&node=28', quote: '自民國60年起興建，並陸續整建迄今' } } },
  { name: '新達山屋', beds: 34, elevation: 3175, lon: 121.278751, lat: 24.429789, quote: '海拔:3175M。' },
  { name: '桃山山屋', beds: 19, elevation: 3275, lon: 121.302476, lat: 24.433048, quote: '海拔:3275M。', photo: 'alpine-taoshan-hut' },
  { name: '瓢簞山屋', beds: 15, elevation: 3135, lon: 121.25488, lat: 24.35571, quote: '海拔:3135M。', built: { year: 2023, label: '改善後開放', text: '改善工程完工，2023 年 4 月 12 日起開放申請（不是最早的興建年份）。', source: { url: 'https://hike.taiwan.gov.tw/news_0_HISmain.aspx?id=3847', quote: '本處預計於112年4月12日早上7點起開放兩座山屋供山友申請使用' } } },
  { name: '油婆蘭山屋', beds: 15, elevation: 3270, lon: 121.20623, lat: 24.32371, quote: '海拔:3270M。', built: { year: 2023, label: '改善後開放', text: '改善工程完工，2023 年 4 月 12 日起開放申請（不是最早的興建年份）。', source: { url: 'https://hike.taiwan.gov.tw/news_0_HISmain.aspx?id=3847', quote: '本處預計於112年4月12日早上7點起開放兩座山屋供山友申請使用' } } },
]

/* ---------- 即時高山天氣：中央氣象署自動氣象站（座標、海拔照氣象署測站清單，2026/12/17 讀取） ---------- */

export type AlpineStation = { id: string; name: string; elevation: number; lon: number; lat: number; where: string }

export const ALPINE_STATIONS: readonly AlpineStation[] = [
  { id: 'C0F0A0', name: '雪山圈谷', elevation: 3587, lon: 121.236339, lat: 24.388594, where: '雪山 9.8K～9.9K' },
  { id: 'C0F9Y0', name: '桃山', elevation: 3313, lon: 121.303808, lat: 24.432739, where: '桃山山屋叉路解說牌附近' },
  { id: 'C0F9Z0', name: '雪山東峰', elevation: 3193, lon: 121.268675, lat: 24.388792, where: '雪山東峰停機坪旁' },
]

/* ---------- 保育提醒 ---------- */

export const ALPINE_CARE: readonly AlpineFact[] = [
  { text: '進入生態保護區要申請、依山屋名額總量管制，但單日往返沒有總量管制；林業署提醒，登山型態改變後要注意登山人數增加對雪山圈谷生態的影響。', source: forest('單日行程未有總量管制') },
  { text: '山屋、工寮旁的垃圾堆最容易捉到臺灣森鼠：廚餘會改變野生動物的分布，請把垃圾全部帶下山。', source: { url: `${SP}florafauna/mammals/515`, quote: '在各山區的登山小屋或工寮的垃圾堆處，本種捕捉率甚高' } },
  { text: '高山的相對濕度低，三六九山莊一帶又是林火跡地，極容易因不小心而起火。', source: climate('極易因不慎而發生林火') },
  { text: '翠池是全臺最高海拔的湖泊，也是山屋的水源，請一起保護景觀與水源。', source: { url: HUT_SOURCE_URL, quote: '翠池為全台最高海拔湖泊，請共同保護翠池景觀及水源。', note: '臺灣登山申請一站式服務網：雪霸宿營地查詢' } },
]

/** 雪霸棉苔：使用者給的名單裡有，但雪霸處、林業署、TaiCOL 都查不到出處（2026/12/17），只列名稱、標待查證 */
export const PENDING_MOSS = { name: '雪霸棉苔', note: '名單上有這種苔蘚，但目前在雪霸處、林業保育署與 TaiCOL 都查不到出處或學名，先不寫任何描述。' } as const
