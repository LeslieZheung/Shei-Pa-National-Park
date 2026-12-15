/* =========================================================================
   照片與授權（2026/12/14 取得）
   -------------------------------------------------------------------------
   以公部門照片為主（使用者 2026/12/14：官網照片經過挑選、較具代表性）：
   - 林業及自然保育署「台灣山林悠遊網」各遊樂區相簿
   - 雪霸國家公園管理處 全球資訊網的物種資料
   兩個網站的「政府網站資料開放宣告」都寫明：網站資料與素材以無償、非專屬、可再授權的方式
   提供公眾利用（可重製、公開傳輸），使用時應註明出處；不得侵害第三人的著作人格權、
   不得惡意變更。所以每一張都標出處、照片上的機關浮水印不裁掉不遮住。
   （兩站頁尾另寫「未經授權請勿使用」，與開放宣告不一致；本站依開放宣告利用，
     使用者若要更保險，可依林業署「圖像授權相關申請表單」另外申請書面同意。）
   公部門網站上找不到合適照片的（雪見大安溪谷、黃魚鴞、寬尾鳳蝶、林鵰）用
   Wikimedia Commons 的 CC BY／CC BY-SA 照片，標示作者與授權。
   - 檔案在 public/photos/：只縮小尺寸、重新壓縮、拿掉 EXIF，沒有裁切或改動畫面內容；
     網頁以 object-cover 版面裁切顯示。
   - 物種標註點的 x、y 是照片上的百分比位置，抽屜裡的照片照原比例顯示、不裁切。
   ========================================================================= */

export type PhotoCredit = {
  /** 拍攝者或提供機關 */
  by: string
  source: 'agency' | 'commons'
  license: 'CC BY 2.0' | 'CC BY 3.0' | 'CC BY 4.0' | 'CC BY-SA 2.0' | 'CC BY-SA 3.0' | 'CC BY-SA 4.0' | '政府網站資料開放宣告'
  licenseUrl: string
  /** 照片所在的原始頁面 */
  page: string
}

export type Photo = {
  id: string
  /** public/photos/ 底下的檔名 */
  file: string
  width: number
  height: number
  alt: string
  /** 拍攝地點（來源有寫才填） */
  place: string | null
  /** 平均色：照片載入前的底色，淡入時不會閃白 */
  tint: string
  credit: PhotoCredit
}

const BY2 = 'https://creativecommons.org/licenses/by/2.0/'
const BY3 = 'https://creativecommons.org/licenses/by/3.0/'
const BY4 = 'https://creativecommons.org/licenses/by/4.0/'
const BYSA2 = 'https://creativecommons.org/licenses/by-sa/2.0/'
const BYSA3 = 'https://creativecommons.org/licenses/by-sa/3.0/'
const BYSA4 = 'https://creativecommons.org/licenses/by-sa/4.0/'
const C = 'https://commons.wikimedia.org/wiki/File:'

const FOREST_OPEN = 'https://www.forest.gov.tw/opendata'
const SPNP_OPEN = 'https://www.spnp.gov.tw/ch/sglarticle/government-open-data-statement'
const WULING_RA = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0300001'
const GUANWU_RA = 'https://recreation.forest.gov.tw/Forest/RA?typ_id=0200004'

const forest = (page: string) =>
  ({ by: '林業及自然保育署 台灣山林悠遊網', source: 'agency', license: '政府網站資料開放宣告', licenseUrl: FOREST_OPEN, page }) as const
const spnp = (page: string) =>
  ({ by: '雪霸國家公園管理處', source: 'agency', license: '政府網站資料開放宣告', licenseUrl: SPNP_OPEN, page }) as const

export const PHOTOS = {
  'wuling-stream': {
    id: 'wuling-stream',
    file: 'wuling-stream.jpg',
    width: 1600,
    height: 1066,
    alt: '武陵國家森林遊樂區的溪流與兩岸森林',
    place: '武陵國家森林遊樂區',
    tint: '#60727d',
    credit: forest(WULING_RA),
  },
  'wuling-autumn': {
    id: 'wuling-autumn',
    file: 'wuling-autumn.jpg',
    width: 1024,
    height: 1037,
    alt: '武陵七家灣溪秋景，溪谷兩側林木轉黃',
    place: '武陵 七家灣溪',
    tint: '#4f6a3c',
    credit: forest(WULING_RA),
  },
  'guanwu-sea-of-clouds': {
    id: 'guanwu-sea-of-clouds',
    file: 'guanwu-sea-of-clouds.jpg',
    width: 1600,
    height: 899,
    alt: '觀霧國家森林遊樂區的雲海',
    place: '觀霧國家森林遊樂區',
    tint: '#6a717d',
    credit: forest(GUANWU_RA),
  },
  'guanwu-holy-ridge': {
    id: 'guanwu-holy-ridge',
    file: 'guanwu-holy-ridge.jpg',
    width: 1600,
    height: 900,
    alt: '從觀霧遠眺聖稜線，白雪覆蓋的雪山主峰',
    place: '觀霧國家森林遊樂區',
    tint: '#6176a2',
    credit: forest(GUANWU_RA),
  },
  'xuejian-daan-valley': {
    id: 'xuejian-daan-valley',
    file: 'xuejian-daan-valley.jpg',
    width: 1600,
    height: 1200,
    alt: '從雪見俯瞰大安溪谷，河床在群山間蜿蜒',
    place: '雪見',
    tint: '#51626c',
    credit: { by: '徐芳蘭', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}View_down_the_valley_of_Daan_River_from_Xuejian.jpg` },
  },
  'sp-salmon': {
    id: 'sp-salmon',
    file: 'sp-salmon.jpg',
    width: 1400,
    height: 1050,
    alt: '溪床上游動的臺灣櫻花鉤吻鮭，體側可見橢圓斑紋',
    place: null,
    tint: '#6e706c',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/fish/1'),
  },
  'sp-fish-owl': {
    id: 'sp-fish-owl',
    file: 'sp-fish-owl.jpg',
    width: 1280,
    height: 853,
    alt: '停在樹枝上的黃魚鴞，頭頂有明顯的耳羽',
    place: '尼泊爾奇特旺國家公園',
    tint: '#75705a',
    credit: { by: 'Hans Stieglitz', source: 'commons', license: 'CC BY-SA 3.0', licenseUrl: BYSA3, page: `${C}Fisch-Uhu.jpg` },
  },
  'sp-pheasant': {
    id: 'sp-pheasant',
    file: 'sp-pheasant.jpg',
    width: 800,
    height: 533,
    alt: '藍腹鷴母鳥站在林下，羽片帶黑色 V 字形斑、眼周紅色',
    place: '武陵國家森林遊樂區',
    tint: '#6f6e6c',
    credit: forest(WULING_RA),
  },
  'sp-salamander': {
    id: 'sp-salamander',
    file: 'sp-salamander.jpg',
    width: 1000,
    height: 605,
    alt: '苔蘚上的觀霧山椒魚，深褐色體側有白色斑點',
    place: null,
    tint: '#757257',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/amphibians/461'),
  },
  'sp-swallowtail': {
    id: 'sp-swallowtail',
    file: 'sp-swallowtail.jpg',
    width: 1280,
    height: 853,
    alt: '寬尾鳳蝶雄蝶腹面，後翅有寬尾突與紅色弦月紋',
    place: null,
    tint: '#878977',
    credit: { by: 'Peellden', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Agehana_maraho_male_ventral_view_20150516.jpg` },
  },
  'sp-sassafras': {
    id: 'sp-sassafras',
    file: 'sp-sassafras.jpg',
    width: 1400,
    height: 788,
    alt: '臺灣檫樹開花，金黃色花簇綴滿枝頭',
    place: '觀霧國家森林遊樂區',
    tint: '#6e88ab',
    credit: forest(GUANWU_RA),
  },
  'sp-black-bear': {
    id: 'sp-black-bear',
    file: 'sp-black-bear.jpg',
    width: 1400,
    height: 931,
    alt: '坐在草叢旁的臺灣黑熊，胸前有白色 V 字形斑',
    place: null,
    tint: '#3b4737',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/536'),
  },
  'sp-black-eagle': {
    id: 'sp-black-eagle',
    file: 'sp-black-eagle.jpg',
    width: 1280,
    height: 853,
    alt: '展翅盤旋的林鵰，全身深褐色',
    place: '南投集集',
    tint: '#e0e0e3',
    credit: { by: 'LiCheng Shih', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}Ictinaetus_malaiensis_malaiensis_at_Jiji,_Nantou_2021-02-07.jpg` },
  },
  'sp-leaf-nosed-bat': {
    id: 'sp-leaf-nosed-bat',
    file: 'sp-leaf-nosed-bat.jpg',
    width: 1200,
    height: 900,
    alt: '倒掛在樹枝上的無尾葉鼻蝠，可見特化的鼻葉與漏斗狀耳殼',
    place: null,
    tint: '#212020',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/484'),
  },
  // ---- 2026/12/14 第二批物種；公部門網站沒有合適照片的取 Commons（CC BY／BY-SA） ----
  'sp-mandarin': {
    id: 'sp-mandarin',
    file: 'sp-mandarin.jpg',
    width: 1280,
    height: 850,
    alt: '雄鴛鴦，紅色的喙、橙色的頸羽與背上的帆羽',
    place: null,
    tint: '#a1867f',
    credit: { by: 'Isana Chiba', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Mandarin_duck_male.jpg` },
  },
  'sp-whistling-thrush': {
    id: 'sp-whistling-thrush',
    file: 'sp-whistling-thrush.jpg',
    width: 1280,
    height: 853,
    alt: '停在欄杆上的臺灣紫嘯鶇，全身深藍色',
    place: '臺北市北投區',
    tint: '#868186',
    credit: {
      by: 'Charles J. Sharp',
      source: 'commons',
      license: 'CC BY-SA 4.0',
      licenseUrl: BYSA4,
      page: `${C}Taiwan_whistling-thrush_(Myophonus_insularis)_Qianshan.jpg`,
    },
  },
  'sp-macaque': {
    id: 'sp-macaque',
    file: 'sp-macaque.jpg',
    width: 1280,
    height: 854,
    alt: '在樹上吃嫩葉的臺灣獼猴',
    place: '大武山自然保留區',
    tint: '#9ba291',
    credit: { by: 'Rasputinemark', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Formosan_rock-monkey,_TaWuShan_Nature_Reserve_2.jpg` },
  },
  'sp-pine': {
    id: 'sp-pine',
    file: 'sp-pine.jpg',
    width: 1280,
    height: 850,
    alt: '臺灣二葉松的針葉與毬果',
    place: '雪山主峰步道',
    tint: '#536c43',
    credit: { by: 'mutolisp', source: 'commons', license: 'CC BY 4.0', licenseUrl: BY4, page: `${C}Pinus_taiwanensis,_雪山主峰步道，Taichung,_Taiwan_1.jpg` },
  },
  'sp-mikado': {
    id: 'sp-mikado',
    file: 'sp-mikado.jpg',
    width: 1280,
    height: 888,
    alt: '走在路上的雄帝雉，眼周紅色、尾羽有白色橫紋',
    place: '玉山國家公園',
    tint: '#868672',
    credit: { by: '邱文強', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}DSC03831帝雉的王者之姿.jpg` },
  },
  'sp-yuhina': {
    id: 'sp-yuhina',
    file: 'sp-yuhina.jpg',
    width: 1280,
    height: 854,
    alt: '停在櫻花枝上的冠羽畫眉，頭上羽冠豎起',
    place: null,
    tint: '#9b969c',
    credit: { by: 'LiCheng Shih', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}Yuhina_brunneiceps_(25228453046).jpg` },
  },
  'sp-bush-robin': {
    id: 'sp-bush-robin',
    file: 'sp-bush-robin.jpg',
    width: 1280,
    height: 854,
    alt: '站在石頭上的雄栗背林鴝，白色眉紋、上胸橙紅色寬帶',
    place: null,
    tint: '#898262',
    credit: {
      by: 'Cataloging Nature',
      source: 'commons',
      license: 'CC BY 2.0',
      licenseUrl: BY2,
      page: `${C}2014-03-28_Tarsiger_johnstoniae_(Collared_Bush_Robin)_male_02.jpg`,
    },
  },
  'sp-cypress': {
    id: 'sp-cypress',
    file: 'sp-cypress.jpg',
    width: 1280,
    height: 960,
    alt: '紅檜巨木的樹幹與樹冠（攝於司馬庫斯巨木群）',
    place: '新竹縣司馬庫斯',
    tint: '#6f705d',
    credit: { by: 'lienyuan lee', source: 'commons', license: 'CC BY 3.0', licenseUrl: BY3, page: `${C}Smangus_Giant_Tree_司馬庫斯巨木_-_panoramio.jpg` },
  },
  'sp-balsam': {
    id: 'sp-balsam',
    file: 'sp-balsam.jpg',
    width: 1280,
    height: 932,
    alt: '棣慕華鳳仙花的花與花距（台北花博栽培展示）',
    place: '台北花博',
    tint: '#242d1d',
    credit: {
      by: '阿橋 HQ',
      source: 'commons',
      license: 'CC BY-SA 2.0',
      licenseUrl: BYSA2,
      page: `${C}棣慕華鳳仙花_Impatiens_devolii_-台北花博_Taipei_Flora_Expo-_(15121908720).jpg`,
    },
  },
  'sp-muntjac': {
    id: 'sp-muntjac',
    file: 'sp-muntjac.jpg',
    width: 1400,
    height: 931,
    alt: '夜間在落葉地面覓食的山羌',
    place: null,
    tint: '#494c35',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/538'),
  },
  'sp-treefrog': {
    id: 'sp-treefrog',
    file: 'sp-treefrog.jpg',
    width: 1400,
    height: 786,
    alt: '趴在葉面上的莫氏樹蛙，背部綠色、眼睛橘紅色',
    place: null,
    tint: '#233407',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/amphibians/455'),
  },
} as const satisfies Record<string, Photo>

export type PhotoId = keyof typeof PHOTOS

/** 照片網址：一律接在 Vite 的 base 後面（GitHub Pages 在子路徑底下） */
export function photoUrl(id: PhotoId): string {
  return `${import.meta.env.BASE_URL}photos/${PHOTOS[id].file}`
}

export const ALL_PHOTOS: readonly Photo[] = Object.values(PHOTOS)
