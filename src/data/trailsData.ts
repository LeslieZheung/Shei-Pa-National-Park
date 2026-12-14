/**
 * 三園區的步道清單（步道篩選器與海拔剖面小圖用）。
 *
 * 使用者 2026/12/14 提供初稿；里程、時間、難度、海拔照下列公開資料逐條核對後修正：
 *   - 雪霸國家公園管理處 武陵／觀霧／雪見遊憩區「遊憩區步道」
 *   - 台灣山林悠遊網 武陵、觀霧國家森林遊樂區，桃山瀑布步道頁
 * 初稿裡官方查不到的兩條（武陵茶園與兆豐橋、雪山登山口景觀步道）改成官方有的賞鳥賞蝶步道、七卡山莊單日往返。
 *   - 雪霸國家公園步道系統分級表（難度 0～5）
 * 官方沒有公布的數字（多數步道的沿途海拔、部分步行時間）一律標成推估（durationBasis／profileBasis）。
 * elevationProfile 固定 10 個節點，只用來畫剖面小圖；端點有公布海拔的才對齊公布數字，其餘只表示起伏形狀。
 */
import type { ParkId, Source } from './sheipaData'

export type TrailParkId = ParkId
export type DifficultyLevel = 'easy' | 'moderate' | 'challenging'

export const DIFFICULTY_LABEL: Record<DifficultyLevel, string> = {
  easy: '輕鬆級',
  moderate: '健行級',
  challenging: '挑戰級',
}

export interface TrailItem {
  id: string
  park: TrailParkId
  name: string
  enName: string
  /** 供篩選器比較用：實際要走的總里程（來回或環線） */
  distanceKm: number
  distanceText: string
  /** 供篩選器時間滑桿用：走完 distanceKm 的時間 */
  durationMinutes: number
  durationText: string
  /** official＝官方公布的時間；estimated＝官方沒有整條路線的時間，依里程與坡度推估 */
  durationBasis: 'official' | 'estimated'
  difficulty: DifficultyLevel
  /** 雪霸國家公園步道系統分級表的等級（0～5）；表上沒有的是 null */
  officialGrade: number | null
  elevationRange: string
  /** 10 個節點的海拔（公尺），畫剖面小圖用 */
  elevationProfile: number[]
  /** anchored＝起訖或最高點對齊公布海拔，中間推估；shape＝官方沒有海拔，只表示起伏 */
  profileBasis: 'anchored' | 'shape'
  seasons: string[]
  summary: string
  highlights: string[]
  sources: Source[]
}

const W = 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-recreation-area'
const WF = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0300001'
const TAOSHAN = 'https://recreation.forest.gov.tw/Trail/RT?tr_id=063'
const XUESHAN = 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route'
const G = 'https://www.spnp.gov.tw/ch/mountaininfo/guanwu-recreation-area'
const X = 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-recreation-area'
const GF = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0200004'
const GRADING = 'https://recreation.forest.gov.tw/Files/News/File/20211007003_file_雪霸國家公園步道系統分級結果.pdf'

/** 把一組起伏形狀等比例縮放到 [lo, hi]：保留形狀、端點對齊公布海拔 */
function fit(shape: readonly number[], lo: number, hi: number): number[] {
  const min = Math.min(...shape)
  const max = Math.max(...shape)
  const span = max - min || 1
  return shape.map((v) => Math.round((lo + ((v - min) / span) * (hi - lo)) / 5) * 5)
}

export const TRAILS_DATA: readonly TrailItem[] = [
  // ================= 武陵遊憩區 =================
  {
    id: 'wl-fish-viewing',
    park: 'wuling',
    name: '武陵路步道（含賞魚步道）',
    enName: 'Wuling Road & Salmon Viewing Trail',
    distanceKm: 6,
    distanceText: '武陵遊客中心至觀魚台，約 6 公里',
    durationMinutes: 120,
    durationText: '約 2 小時（推估）',
    durationBasis: 'estimated',
    difficulty: 'easy',
    officialGrade: 0,
    elevationRange: '起點約 1,717 m',
    elevationProfile: [1717, 1720, 1724, 1728, 1733, 1738, 1743, 1747, 1750, 1752],
    profileBasis: 'shape',
    seasons: ['春季櫻花', '秋季紅榨槭、青楓'],
    summary: '七家灣溪禁止進入，想看臺灣櫻花鉤吻鮭要到觀魚台：高高的堤防下溪水澄澈見底，魚兒游過一目了然；在武陵吊橋上也看得到。',
    highlights: ['觀魚台看櫻花鉤吻鮭', '七家灣溪澄澈見底', '分級表難度 0，最平緩'],
    sources: [
      { url: WF, quote: '七家灣溪是禁止入內的，想看見牠得在觀魚台' },
      { url: W, quote: '武陵遊客中心標高約1,717公尺' },
      { url: GRADING, note: '武陵遊客中心→觀魚台，6 公里、0.5 日、難度 0' },
    ],
  },
  {
    id: 'wl-bird-butterfly',
    park: 'wuling',
    name: '賞鳥賞蝶步道',
    enName: 'Bird & Butterfly Trail',
    distanceKm: 2,
    distanceText: '全長約 2 公里（單程）',
    durationMinutes: 60,
    durationText: '約 1 小時（推估）',
    durationBasis: 'estimated',
    difficulty: 'easy',
    officialGrade: null,
    elevationRange: '未公布',
    elevationProfile: [1760, 1765, 1775, 1790, 1810, 1820, 1805, 1790, 1772, 1760],
    profileBasis: 'shape',
    seasons: ['夏季冇骨消開花'],
    summary: '由早期果園的產業道路改建，與武陵路平行、隱在路上方的樹林裡，從武陵管理站入口廣場經松林、賞櫻、濕地生態區到花海區。',
    highlights: ['馬兜鈴（鳳蝶食草）', '冇骨消（蝴蝶蜜源）', '臺灣胡桃、臺灣黃杉'],
    sources: [
      { url: W, quote: '步道全長約2公里，與武陵路平行，隱於道路上方樹林之中' },
      { url: W, quote: '步道旁長有許多臺灣原生的馬兜鈴，是鳳蝶的食草植物；夏天開白花的冇骨消也是蝴蝶最愛的蜜源植物' },
      { url: W, quote: '步道鋪面不平整且部分路段坡度較陡，雨季易濕滑且冬季易結霜' },
    ],
  },
  {
    id: 'wl-qika',
    park: 'wuling',
    name: '七卡山莊單日往返',
    enName: 'Qika Cabin Day Hike',
    distanceKm: 4,
    distanceText: '雪山登山口至七卡山莊單程 2 公里（來回 4 公里）',
    durationMinutes: 180,
    durationText: '來回約 3 小時',
    durationBasis: 'official',
    difficulty: 'moderate',
    officialGrade: null,
    elevationRange: '2,140 – 2,460 m',
    elevationProfile: [2140, 2175, 2210, 2245, 2285, 2320, 2360, 2395, 2430, 2460],
    profileBasis: 'anchored',
    seasons: [],
    summary: '雪山登山口服務站現場登記入園，每日限額 80 人；開放 9:00～16:30，下午 2:30 後不再受理。七卡山莊泰雅語 Kikuru，早期是族人的重要獵場。',
    highlights: ['七卡山莊 2,460 m', '當日現場登記、每日限 80 人', '雪山主峰線的第一段'],
    sources: [
      { url: W, quote: '雪山登山口至七卡山莊單程2公里，來回約3小時' },
      { url: W, quote: '每日限額80人' },
      { url: W, quote: '七卡山莊海拔2,460公尺' },
      { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP002', quote: '2140~3886公尺', note: '登山口海拔取範圍下限' },
    ],
  },
  {
    id: 'wl-taoshan-waterfall',
    park: 'wuling',
    name: '桃山瀑布步道',
    enName: 'Taoshan Waterfall Trail',
    distanceKm: 8.6,
    distanceText: '單程約 4.3 公里（來回 8.6 公里）',
    durationMinutes: 260,
    durationText: '單程約 2 小時 10 分；來回約 4 小時（推估）',
    durationBasis: 'estimated',
    difficulty: 'moderate',
    officialGrade: 1,
    elevationRange: '1,800 – 2,200 m',
    elevationProfile: fit([1850, 1890, 1930, 1970, 2010, 2050, 2090, 2130, 2170, 2200], 1800, 2200),
    profileBasis: 'anchored',
    seasons: ['春季櫻花', '秋季紅葉'],
    summary: '過武陵吊橋後緩坡爬升，之後以「之」字形迂迴、愈走愈陡。終點的桃山瀑布高約 80 公尺，水煙飄散，又名「煙聲瀑布」。',
    highlights: ['高約 80 公尺的桃山瀑布', '超過 40 種鳥類，藍腹鷴、白眉林鴝', '巒大杉、台灣杉造林地'],
    sources: [
      { url: W, quote: '單程約 4.3公里，往返8.6 公里' },
      { url: W, quote: '以「之」字形迂迴前進時則愈形陡峭' },
      { url: WF, quote: '桃山瀑布，全長高約80公尺……因而有「煙聲瀑布」美名' },
      { url: TAOSHAN, quote: '1,800 ~ 2,200 公尺' },
      { url: GRADING, note: '武陵吊橋→桃山瀑布→武陵吊橋，8.6 公里、0.5 日、難度 1' },
    ],
  },
  {
    id: 'wl-xueshan-east',
    park: 'wuling',
    name: '雪山東峰線',
    enName: 'Xueshan East Peak Trail',
    distanceKm: 10.2,
    distanceText: '單程 5.1 公里（來回 10.2 公里）',
    durationMinutes: 330,
    durationText: '約 1 日；來回約 5.5 小時（推估）',
    durationBasis: 'estimated',
    difficulty: 'challenging',
    officialGrade: 3,
    elevationRange: '2,140 – 3,201 m',
    elevationProfile: [2140, 2250, 2360, 2460, 2570, 2690, 2820, 2960, 3090, 3201],
    profileBasis: 'anchored',
    seasons: [],
    summary: '從雪山登山口經七卡山莊登上雪山東峰，是雪山主峰線的前段。七卡山莊以上須依國家公園規定申請入園。',
    highlights: ['雪山東峰 3,201 m', '經七卡山莊 2,460 m', '分級表難度 3'],
    sources: [
      { url: XUESHAN, quote: '雪山東峰5.1公里(單程)' },
      { url: XUESHAN, quote: '雪山東峰3201公尺' },
      { url: W, quote: '七卡山莊海拔2,460公尺' },
      { url: GRADING, note: '雪山登山口→雪山東峰→雪山登山口，10.2 公里、1 日、難度 3' },
    ],
  },

  // ================= 觀霧遊憩區 =================
  {
    id: 'gw-yunwu',
    park: 'guanwu',
    name: '雲霧步道',
    enName: 'Yulun Cloud & Mist Trail',
    distanceKm: 1.7,
    distanceText: '單程約 848 公尺（來回約 1.7 公里）',
    durationMinutes: 40,
    durationText: '來回約 40 分鐘',
    durationBasis: 'official',
    difficulty: 'easy',
    officialGrade: 1,
    elevationRange: '2,114 – 2,175 m',
    elevationProfile: fit([0, 15, 30, 45, 50, 40, 25, 10, 5, 0], 2114, 2175),
    profileBasis: 'anchored',
    seasons: [],
    summary: '泰雅語名 Yulun（雲霧）。以觀霧遊客中心戶外觀景台為起點，全線木棧道，孩童與長者都能走完，沿途三處賞景平台。',
    highlights: ['雪山到大霸尖山的聖稜線群峰', '三處賞景平台', '全線木棧道'],
    sources: [
      { url: G, quote: '全長約848公尺，步行來回約需40分鐘' },
      { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?p=SP003', quote: '2114~2175公尺' },
      { url: GRADING, note: '觀霧管理站→觀景平台→觀霧管理站，1.6 公里、難度 1' },
    ],
  },
  {
    id: 'gw-kuaishan',
    park: 'guanwu',
    name: '檜山巨木群步道',
    enName: 'Kuaishan Giant Trees Trail',
    distanceKm: 5.6,
    distanceText: '至巨木群來回約 5.6 公里（步道全長 4 公里）',
    durationMinutes: 165,
    durationText: '約 2.5～3 小時（推估）',
    durationBasis: 'estimated',
    difficulty: 'moderate',
    officialGrade: 2,
    elevationRange: '未公布',
    elevationProfile: [2010, 2030, 2060, 2090, 2120, 2150, 2130, 2100, 2070, 2050],
    profileBasis: 'shape',
    seasons: ['6 月起鳳仙花'],
    summary: '由早期伐木運材的台車道改設，坡度起伏不大。步道 2.8 公里處有 5 株千年紅檜，二號神木樹圍約 17.2 公尺最大。',
    highlights: ['2.8K 處 5 株千年紅檜', '遠眺五峰丘陵、五指山、鵝公髻山', '棣慕華鳳仙花、黃花鳳仙花'],
    sources: [
      { url: G, quote: '檜山巨木步道全長4公里……步道2.8公里處有5株千年紅檜' },
      { url: GF, quote: '以二號神木樹圍最大，約17.2公尺' },
      { url: GRADING, note: '觀霧山莊→樂山林道→巨木群步道→觀霧山莊，5.6 公里、1 日、難度 2' },
    ],
  },
  {
    id: 'gw-waterfall',
    park: 'guanwu',
    name: '觀霧瀑布步道',
    enName: 'Guanwu Waterfall Trail',
    distanceKm: 3.0,
    distanceText: '單程約 1.5 公里（來回 3 公里）',
    durationMinutes: 120,
    durationText: '去程下坡約 50 分鐘、回程上坡約 70 分鐘',
    durationBasis: 'official',
    difficulty: 'moderate',
    officialGrade: null,
    elevationRange: '落差約 280 m',
    // 去程一路下坡到瀑布、回程上坡（官方）；起訖海拔未公布，只畫落差
    elevationProfile: fit([2000, 1940, 1870, 1800, 1750, 1750, 1800, 1870, 1940, 2000], 1720, 2000),
    profileBasis: 'shape',
    seasons: [],
    summary: '起點在觀霧山莊前停車場旁，沿階梯一路下切到觀景亭，對面山壁上是落差 30 餘公尺的觀霧瀑布。沿途人工杉林與天然闊葉林交錯，鳥類豐富。',
    highlights: ['落差 30 餘公尺的觀霧瀑布', '香杉巨木與闊葉林', '先下後上，回程較費力'],
    sources: [
      { url: G, quote: '全程約1,500公尺，去程為下坡，步行約50分鐘……回程則為上坡，步行約需70分鐘' },
      { url: GF, quote: '步道海拔落差約280公尺' },
    ],
  },
  {
    id: 'gw-zhenshan',
    park: 'guanwu',
    name: '榛山步道',
    enName: 'Zhenshan Loop Trail',
    distanceKm: 8.13,
    distanceText: '環線 4.13 公里＋大鹿林道西線來回 4 公里',
    durationMinutes: 240,
    durationText: '來回約 4 小時',
    durationBasis: 'official',
    difficulty: 'challenging',
    officialGrade: 2,
    elevationRange: '1,900 – 2,350 m',
    elevationProfile: fit([2020, 2050, 2100, 2180, 2290, 2410, 2489, 2340, 2160, 2020], 1900, 2350),
    profileBasis: 'anchored',
    seasons: ['4～5 月杜鵑', '夏日避暑'],
    summary: '觀霧的登高環線。最高處是榛山北稜稜脊越嶺點（不是榛山山頂），穿過稜脊樹縫就能望見聖稜線與雪山西稜。',
    highlights: ['聖稜線與雪山西稜展望', '4～5 月森氏杜鵑、台灣杜鵑、西施花', '環狀路線，可經榛亭回到入口'],
    sources: [
      { url: G, quote: '步道全程為4,130公尺，但加上大鹿林道西線往返4公里的路程，來回約需4小時左右' },
      { url: G, quote: '4~5月造訪可見森氏、台灣杜鵑及西施花綻放，是夏日避暑最佳勝地' },
      {
        url: 'https://recreation.forest.gov.tw/Files/Forest/RA/DM/0200004/觀霧_解說摺頁_1216 定稿-1.pdf',
        quote: '一路從海拔 1900 公尺登上海拔 2,350 公尺的榛山觀景台',
      },
      { url: GRADING, note: '觀霧山莊→榛山→觀霧山莊，8.2 公里、1 日、難度 2' },
    ],
  },
  {
    id: 'gw-honeymoon',
    park: 'guanwu',
    name: '蜜月小徑',
    enName: 'Honeymoon Path',
    distanceKm: 0.45,
    distanceText: '全程約 450 公尺',
    durationMinutes: 20,
    durationText: '約 20 分鐘（推估）',
    durationBasis: 'estimated',
    difficulty: 'easy',
    officialGrade: null,
    elevationRange: '未公布',
    elevationProfile: [2000, 2004, 2008, 2012, 2018, 2020, 2015, 2010, 2005, 2000],
    profileBasis: 'shape',
    seasons: [],
    summary: '連接觀霧山莊與檜山巨木群步道的短徑，林下苔蘚豐富，適合散步熱身。',
    highlights: ['苔蘚景觀', '原始森林', '可接檜山巨木群步道'],
    sources: [{ url: GF, quote: '蜜月小徑連接觀霧山莊與檜山巨木群步道，步道內有豐富的苔蘚景觀及原始森林，全程僅450公尺' }],
  },

  // ================= 雪見遊憩區 =================
  {
    id: 'xj-forest',
    park: 'xuejian',
    name: '雪見林間步道',
    enName: 'Xuejian Forest Trails',
    distanceKm: 1.8,
    distanceText: '木棧步道全長約 920 公尺；繞經司馬限林道約 1.8 公里',
    durationMinutes: 50,
    durationText: '約 50 分鐘（推估）',
    durationBasis: 'estimated',
    difficulty: 'easy',
    officialGrade: 1,
    elevationRange: '起點約 1,877 m',
    elevationProfile: fit([1870, 1882, 1895, 1910, 1920, 1915, 1902, 1888, 1876, 1870], 1877, 1927),
    profileBasis: 'shape',
    seasons: [],
    summary: '四條循環木棧步道加一段人車分道木棧道，含一座開放式林間教室，在不大的範圍裡體驗雪見中海拔闊葉林。',
    highlights: ['中海拔闊葉林景觀', '開放式林間教室', '循環木棧步道'],
    sources: [
      { url: X, quote: '林間步道為四條主要木棧步道（循環步道）及一獨立人車分道木棧道所組成，全長約920公尺' },
      { url: X, quote: '雪見遊客中心標高約1,877公尺' },
      { url: GRADING, note: '雪見遊客中心→司馬限林道→雪見遊客中心，1.8 公里、難度 1' },
    ],
  },
  {
    id: 'xj-simaxian',
    park: 'xuejian',
    name: '司馬限林道（遊客中心至北坑山登山口）',
    enName: 'Simaxian Forest Road',
    distanceKm: 12.4,
    distanceText: '單程 6.2 公里（來回 12.4 公里）',
    durationMinutes: 225,
    durationText: '約 3.5～4 小時（推估）',
    durationBasis: 'estimated',
    difficulty: 'moderate',
    officialGrade: null,
    elevationRange: '起點約 1,877 m',
    elevationProfile: fit([1870, 1885, 1900, 1915, 1930, 1945, 1960, 1975, 1990, 2000], 1877, 2000),
    profileBasis: 'shape',
    seasons: [],
    summary: '遊客中心之後的林道路段以人行為主，只開放救難與公務車輛；沿途經東洗水山登山口（3.8K）到北坑山登山口（6.2K）。路基多處受損，大雨後可能坍塌。',
    highlights: ['東洗水山、北坑山兩處登山口', '人行為主的林道', '出發前留意林道開放狀況'],
    sources: [
      { url: X, quote: '雪見遊客中心 ←3.8k→ 東洗水山登山口' },
      { url: X, quote: '雪見遊客中心←6.2k→北坑山登山口' },
      { url: X, quote: '該路段將以人行步道區為主，僅開放救難及公務車輛行駛' },
    ],
  },
  {
    id: 'xj-dongxishui',
    park: 'xuejian',
    name: '東洗水山步道',
    enName: 'Dongxishui Mountain Trail',
    distanceKm: 9.2,
    distanceText: '單程 4.6 公里（來回 9.2 公里）',
    durationMinutes: 220,
    durationText: '約 3.5～4 小時（推估）；登山口至山頂來回約 1.5 小時',
    durationBasis: 'estimated',
    difficulty: 'challenging',
    officialGrade: 2,
    elevationRange: '1,877 – 2,248 m',
    // 前 3.8 公里林道平緩，最後 0.8 公里幾近垂直陡升（官方）；登山口海拔未公布
    elevationProfile: fit([1870, 1890, 1910, 1930, 1940, 2015, 2095, 2175, 2248, 2248], 1877, 2248),
    profileBasis: 'anchored',
    seasons: [],
    summary: '雪見地區最高山。前段走司馬限林道到 27.5K 登山口，最後 800 公尺全線幾近垂直陡升，周邊是柳杉與香杉造林地。',
    highlights: ['2,248 m 雪見最高山', '最後 800 公尺陡升', '柳杉、香杉造林地'],
    sources: [
      { url: X, quote: '東洗水山標高2,248公尺，為雪見地區之最高山' },
      { url: X, quote: '步道單程800公尺……全線幾近垂直陡升……約需1.5小時可來回登山口' },
      { url: GRADING, note: '9 公里來回、1 日、難度 2' },
    ],
  },
  {
    id: 'xj-beikeng',
    park: 'xuejian',
    name: '北坑山步道',
    enName: 'Beikeng Mountain Trail',
    distanceKm: 15.2,
    distanceText: '單程 7.58 公里（來回約 15.2 公里）',
    durationMinutes: 330,
    durationText: '約 5.5 小時（推估）；登山口至山頂約 70 分鐘',
    durationBasis: 'estimated',
    difficulty: 'challenging',
    officialGrade: 2,
    elevationRange: '1,877 – 2,163 m',
    elevationProfile: fit([1870, 1895, 1920, 1945, 1970, 2000, 2045, 2095, 2140, 2162], 1877, 2163),
    profileBasis: 'anchored',
    seasons: [],
    summary: '走司馬限林道 6.2 公里到 29.9K 登山口，再上 1.38 公里抵北坑山。回程可改走昔日伐木留下的木馬道（1.59 公里，約 40 分鐘），起伏不大。',
    highlights: ['北坑山 2,163 m', '昔日伐木木馬道', '起伏不大，適合一般遊客'],
    sources: [
      { url: X, quote: '北坑山標高2,163公尺，登山口位於司馬限林道29.9公里處，本登山步道單程長1.38公里，約需70分鐘可抵達山頂' },
      { url: X, quote: '沿著平緩的昔日伐木留下之木馬道，單程長1.59公里，約需40分鐘回到登山口' },
      { url: GRADING, note: '14.6 公里來回、1 日、難度 2' },
    ],
  },
  {
    id: 'xj-erpensong',
    park: 'xuejian',
    name: '二本松與丸田砲台遺址步道',
    enName: 'Erbensong & Maruta Fort Trail',
    distanceKm: 1.6,
    distanceText: '來回約 1.6 公里（遺址步道全長約 745 公尺）',
    durationMinutes: 40,
    durationText: '來回約 40 分鐘',
    durationBasis: 'official',
    difficulty: 'easy',
    officialGrade: 1,
    elevationRange: '未公布',
    elevationProfile: [1320, 1310, 1300, 1290, 1280, 1280, 1290, 1300, 1310, 1320],
    profileBasis: 'shape',
    seasons: [],
    summary: '二本松解說站是昔日二本松駐在所舊址，可俯瞰大安溪谷。南向坡面的丸田砲台遺址，是日治時期監控大安溪畔泰雅族北勢群部落所設。',
    highlights: ['俯瞰大安溪谷', '丸田砲台遺址', '北勢群歷史'],
    sources: [
      { url: X, quote: '二本松解說站具豐富的人文史蹟、原住民文化，及俯瞰大安溪谷的壯麗景觀' },
      { url: X, quote: '丸田砲台遺址步道全長約745公尺，來回需計40分鐘' },
      { url: GRADING, note: '二本松解說站→砲台遺址→二本松解說站，1.6 公里、難度 1' },
    ],
  },
]

export function trailsOf(park: TrailParkId): TrailItem[] {
  return TRAILS_DATA.filter((t) => t.park === park)
}
