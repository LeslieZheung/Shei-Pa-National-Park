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
const TC_OPEN = 'https://taichung.forest.gov.tw/opendata'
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
  'guanwu-zhenshan': {
    id: 'guanwu-zhenshan',
    file: 'guanwu-zhenshan.jpg',
    width: 1600,
    height: 1200,
    alt: '從大鹿林道東線眺望榛山全景',
    place: '觀霧 大鹿林道東線',
    tint: '#6d8199',
    credit: spnp('https://www.spnp.gov.tw/ch/specialreport/latest-news/3613'),
  },
  'xuejian-holy-ridge': {
    id: 'xuejian-holy-ridge',
    file: 'xuejian-holy-ridge.jpg',
    width: 1600,
    height: 1067,
    alt: '從雪見遊憩區遠眺聖稜線，雪山主峰積雪',
    place: '雪見遊憩區',
    tint: '#4d6384',
    credit: spnp('https://www.spnp.gov.tw/ch/specialreport/latest-news/2817'),
  },
  'wenshui-lake': {
    id: 'wenshui-lake',
    file: 'wenshui-lake.jpg',
    width: 1477,
    height: 1108,
    alt: '汶水園區的生態景觀湖與蓊鬱樹林',
    place: '汶水園區',
    tint: '#5c7991',
    credit: spnp('https://www.spnp.gov.tw/ch/specialreport/latest-news/3689'),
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
  'sp-barbet': {
    id: 'sp-barbet',
    file: 'sp-barbet.jpg',
    width: 1280,
    height: 1706,
    alt: '停在木樁上的五色鳥，額喉金黃、臉頰天藍',
    place: '臺北市北投區',
    tint: '#6c7a82',
    credit: { by: 'Charles J. Sharp', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Taiwan_barbet_(Psilopogon_nuchalis)_Qianshan_2.jpg` },
  },
  'sp-sibia': {
    id: 'sp-sibia',
    file: 'sp-sibia.jpg',
    width: 1280,
    height: 960,
    alt: '停在山櫻花枝上的白耳畫眉，黑頭頂、白色過眼線',
    place: '臺灣山區',
    tint: '#9e7179',
    credit: { by: 'Charles Lam from Hong Kong, China', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Flower_Lover_(12491181255).jpg` },
  },
  'sp-green-tit': {
    id: 'sp-green-tit',
    file: 'sp-green-tit.jpg',
    width: 1140,
    height: 760,
    alt: '停在橫枝上的青背山雀，白臉頰、黃腹中央有黑色縱帶',
    place: '臺灣',
    tint: '#5a6234',
    credit: { by: 'Francesco Veronesi', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Parus_monticolus.jpg` },
  },
  'sp-woodpecker': {
    id: 'sp-woodpecker',
    file: 'sp-woodpecker.jpg',
    width: 1280,
    height: 960,
    alt: '叼著食物的雄白背啄木（大赤啄木），紅頭頂、黑白相間的背（非臺灣亞種）',
    place: null,
    tint: '#88887b',
    credit: { by: 'Alastair Rae from London, United Kingdom', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}White-backed_Woodpecker_(3529143442).jpg` },
  },
  'sp-minivet': {
    id: 'sp-minivet',
    file: 'sp-minivet.jpg',
    width: 1280,
    height: 853,
    alt: '停在枯枝上的雄灰喉山椒鳥，灰頭灰白喉、朱紅色胸腹',
    place: '新北市新店區',
    tint: '#7499ce',
    credit: { by: 'Charles J. Sharp', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Grey-chinned_minivet_(Pericrocotus_solaris_griseogularis)_male_Xindian.jpg` },
  },
  'sp-laughingthrush': {
    id: 'sp-laughingthrush',
    file: 'sp-laughingthrush.jpg',
    width: 1280,
    height: 854,
    alt: '站在草地上的臺灣噪眉，白眉斑、金黃色翼和尾',
    place: '大雪山',
    tint: '#77786d',
    credit: { by: 'Cataloging Nature', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}2014-03-28_Trochalopteron_morrisonianum_(White-whiskered_Laughingthrush)_01.jpg` },
  },
  'sp-liocichla': {
    id: 'sp-liocichla',
    file: 'sp-liocichla.jpg',
    width: 1280,
    height: 960,
    alt: '站在石頭上的黃胸藪眉，眼前有橙黃色斑',
    place: '臺灣',
    tint: '#88867a',
    credit: { by: 'Charles Lam from Hong Kong, China', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Watching_(13870228103).jpg` },
  },
  'sp-bamboo-partridge': {
    id: 'sp-bamboo-partridge',
    file: 'sp-bamboo-partridge.jpg',
    width: 1280,
    height: 853,
    alt: '站在碎石路上的臺灣竹雞，灰臉、栗色頭頂，腹側有斑點',
    place: '陽明山國家公園',
    tint: '#938552',
    credit: { by: 'Alexander Synaptic', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Bambusicola_thoracicus_-Yangmingshan_National_Park,_Taiwan-8.jpg` },
  },
  'sp-white-tailed-robin': {
    id: 'sp-white-tailed-robin',
    file: 'sp-white-tailed-robin.jpg',
    width: 1280,
    height: 853,
    alt: '站在木頭上的雄白尾鴝，全身深藍、尾羽有白斑（指名亞種）',
    place: '泰國安康山',
    tint: '#778874',
    credit: { by: 'JJ Harrison', source: 'commons', license: 'CC BY-SA 3.0', licenseUrl: BYSA3, page: `${C}Myiomela_leucura_-_Doi_Ang_Khang.jpg` },
  },
  'sp-whites-thrush': {
    id: 'sp-whites-thrush',
    file: 'sp-whites-thrush.jpg',
    width: 1280,
    height: 960,
    alt: '站在地上的白氏地鶇，全身鱗狀斑紋、白眼圈',
    place: '香港',
    tint: '#806d67',
    credit: { by: 'Charles Lam from Hong Kong, China', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Little_Tiger_(8366259554).jpg` },
  },
  'sp-treepie': {
    id: 'sp-treepie',
    file: 'sp-treepie.jpg',
    width: 1140,
    height: 760,
    alt: '停在枝上的樹鵲，黑額、灰頭、栗褐色背',
    place: '臺灣',
    tint: '#9f9564',
    credit: { by: 'Francesco Veronesi from Italy', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Grey_Treepie_-_Taiwan_S4E5639_(22595777170).jpg` },
  },
  'sp-serpent-eagle': {
    id: 'sp-serpent-eagle',
    file: 'sp-serpent-eagle.jpg',
    width: 1280,
    height: 1920,
    alt: '停在樹枝上的大冠鷲，黃眼、鮮黃色蠟膜',
    place: '花蓮縣新城鄉',
    tint: '#5c6d7b',
    credit: { by: '尹若宇', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Spilornis_cheela_hoya_-_尹若宇_-_445673500.jpeg` },
  },
  'sp-bushtit': {
    id: 'sp-bushtit',
    file: 'sp-bushtit.jpg',
    width: 1400,
    height: 850,
    alt: '停在枝上的紅頭山雀，栗紅頭頂、黑喉斑、栗紅胸帶',
    place: null,
    tint: '#597a3e',
    credit: { by: '林業及自然保育署臺中分署（張家豪 攝）', source: 'agency', license: '政府網站資料開放宣告', licenseUrl: TC_OPEN, page: 'https://taichung.forest.gov.tw/0000268' },
  },
  'sp-yellow-tit': {
    id: 'sp-yellow-tit',
    file: 'sp-yellow-tit.jpg',
    width: 1280,
    height: 853,
    alt: '停在橫枝上的黃山雀，黑色羽冠、黃色臉與腹',
    place: '臺中市大雪山',
    tint: '#57637a',
    credit: { by: 'Cataloging Nature', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}2014-03-30_Machlolophus_holsti_(Yellow_Tit)_01.jpg` },
  },
  'sp-wood-owl': {
    id: 'sp-wood-owl',
    file: 'sp-wood-owl.jpg',
    width: 1280,
    height: 1792,
    alt: '停在樹枝上正面看鏡頭的褐林鴞，臉盤明顯、胸腹有細橫紋（非臺灣亞種）',
    place: '印度西孟加拉邦',
    tint: '#5f7a53',
    credit: { by: 'Tisha Mukherjee', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Brown_Wood-Owl_in_Kankrajhore_February_2024_by_Tisha_Mukherjee_04.jpg` },
  },
  'sp-serow': {
    id: 'sp-serow',
    file: 'sp-serow.jpg',
    width: 1400,
    height: 934,
    alt: '站在落葉林下回頭看鏡頭的臺灣野山羊',
    place: null,
    tint: '#8b7d44',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/540'),
  },
  'sp-sambar': {
    id: 'sp-sambar',
    file: 'sp-sambar.jpg',
    width: 1400,
    height: 1050,
    alt: '走在高山草坡上的雄水鹿，頭上有大而分叉的角',
    place: null,
    tint: '#7b865f',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/539'),
  },
  'sp-marten': {
    id: 'sp-marten',
    file: 'sp-marten.jpg',
    width: 1400,
    height: 913,
    alt: '草叢邊的兩隻黃喉貂，黑頭、鮮黃色喉胸',
    place: null,
    tint: '#666b53',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/532'),
  },
  'sp-mongoose': {
    id: 'sp-mongoose',
    file: 'sp-mongoose.jpg',
    width: 1400,
    height: 933,
    alt: '在林下土堆上覓食的一群食蟹獴，頸側有白紋',
    place: null,
    tint: '#2d391e',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/531'),
  },
  'sp-flying-squirrel': {
    id: 'sp-flying-squirrel',
    file: 'sp-flying-squirrel.jpg',
    width: 1400,
    height: 933,
    alt: '夜裡在樹葉間吃東西的白面鼯鼠，白臉、赤褐色背',
    place: null,
    tint: '#3b381a',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/mammals/526'),
  },
  'sp-sonani': {
    id: 'sp-sonani',
    file: 'sp-sonani.jpg',
    width: 1400,
    height: 1050,
    alt: '在石頭下泥地上捲著身體的楚南氏山椒魚，深褐色背上布滿黃褐色斑',
    place: '品田山（武陵四秀）',
    tint: '#856c50',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/amphibians/11'),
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
  // 森林與林業記憶：雪霸處、林業署沒有拍得出辨識特徵的照片（2026/12/15 查過），用 Commons
  'tree-hinoki': {
    id: 'tree-hinoki',
    file: 'tree-hinoki.jpg',
    width: 960,
    height: 1280,
    alt: '觀霧的臺灣扁柏巨木，紅褐色樹幹長條剝落，樹前有解說牌',
    place: '苗栗縣觀霧國家森林遊樂區',
    tint: '#7a7b66',
    credit: { by: 'lienyuan lee', source: 'commons', license: 'CC BY 3.0', licenseUrl: BY3, page: `${C}台灣扁柏_Chamaecyparis_taiwanensis,_Guanwu_National_Forest,_Taiwan.jpg` },
  },
  'tree-luanta': {
    id: 'tree-luanta',
    file: 'tree-luanta.jpg',
    width: 713,
    height: 1268,
    alt: '高 68 公尺的巒大杉，樹幹中段有一位攀樹調查人員',
    place: '拍攝地點未註明',
    tint: '#51606c',
    credit: { by: 'Epiphytehsu', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Mr._68.jpg` },
  },
  'tree-kanehirae': {
    id: 'tree-kanehirae',
    file: 'tree-kanehirae.jpg',
    width: 960,
    height: 1280,
    alt: '牛樟枝頭的葉片與頂生的圓錐花序',
    place: '臺中市國立自然科學博物館植物園（栽植）',
    tint: '#abada4',
    credit: { by: 'Ping an Chang', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}牛樟Cinnamomum_kanehirae_20210503094855_10.jpg` },
  },
  'tree-carlesii': {
    id: 'tree-carlesii',
    file: 'tree-carlesii.jpg',
    width: 1280,
    height: 853,
    alt: '長尾尖葉櫧的枝葉，革質的深綠色葉片與淺色新芽',
    place: '紐西蘭 Hackfalls 樹木園（栽植）',
    tint: '#5f7148',
    credit: { by: 'Krzysztof Ziarnek, Kenraiz', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Castanopsis_carlesii_kz01.jpg` },
  },
  'tree-hemlock': {
    id: 'tree-hemlock',
    file: 'tree-hemlock.jpg',
    width: 960,
    height: 1706,
    alt: '枝椏向四面伸展、樹冠如傘的臺灣鐵杉',
    place: '玉山國家公園塔塔加鞍部途中',
    tint: '#58584b',
    credit: { by: 'jeff~', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}Taiwan_hemlock_tree_on_the_road_to_Tataka_Saddle_in_Yushan_National_Park.jpg` },
  },
  'tree-sugi': {
    id: 'tree-sugi',
    file: 'tree-sugi.jpg',
    width: 1280,
    height: 853,
    alt: '樹幹通直、成排種植的柳杉人工林',
    place: '南投縣溪頭（臺大實驗林）',
    tint: '#464842',
    credit: { by: 'lienyuan lee', source: 'commons', license: 'CC BY 3.0', licenseUrl: BY3, page: `${C}溪頭柳杉實驗林_Xitou_Sugi_Experimental_Forest_-_panoramio.jpg` },
  },
  'wenshui-visitor-center': {
    id: 'wenshui-visitor-center',
    file: 'wenshui-visitor-center.jpg',
    width: 1600,
    height: 1091,
    alt: '汶水遊客中心：白牆、紅瓦斜屋頂的建築，背後是雲霧中的淺山',
    place: '苗栗縣大湖鄉 汶水遊客中心（2015 年）',
    tint: '#ababa3',
    credit: { by: 'Jiashiang', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}Exterior_view_of_Wenshui_Visitor_Center.jpg` },
  },
  /* ---- 2026/12/17 汶水代表物種（Commons 只用 CC BY／CC BY-SA；照片都在臺灣拍的） ---- */
  'sp-goshawk': {
    id: 'sp-goshawk', file: 'sp-goshawk.jpg', width: 1400, height: 933,
    alt: '停在木樁上的鳳頭蒼鷹，灰色頭部、胸前赤褐色縱紋、腹部橫紋',
    place: '彰化縣', tint: '#aaaa80',
    credit: { by: '尹若宇', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Taiwan_Crested_Goshawk,_台灣彰化縣_imported_from_iNaturalist_photo_117212584.jpg` },
  },
  'sp-monarch': {
    id: 'sp-monarch', file: 'sp-monarch.jpg', width: 1400, height: 933,
    alt: '黑枕藍鶲雄鳥停在杯狀巢邊，巢裡有幼鳥；天藍色頭部、頭後黑斑、腹部白色',
    place: '南投縣集集鎮（特有生物研究保育中心）', tint: '#95955e',
    credit: { by: 'LiCheng Shih', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}Hypothymis_azurea_oberholseri_adult_and_juveniles_at_Endemic_Species_Research_Institute_2021-04-20.jpg` },
  },
  'sp-black-bulbul': {
    id: 'sp-black-bulbul', file: 'sp-black-bulbul.jpg', width: 1400, height: 933,
    alt: '兩隻紅嘴黑鵯停在樹枝上，全身黑色、嘴與腳鮮紅',
    place: '臺灣', tint: '#8b8a62',
    credit: { by: 'Cataloging Nature', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}2014-04-05_Hypsipetes_leucocephalus_nigerrimus_(Black_Bulbul).jpg` },
  },
  'sp-bulbul': {
    id: 'sp-bulbul', file: 'sp-bulbul.jpg', width: 1400, height: 934,
    alt: '停在枯枝上的白頭翁，頭頂到後頭白色、兩頰黑色',
    place: '臺灣', tint: '#99a0af',
    credit: { by: 'Charles J. Sharp', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Light-vented_bulbul_(Pycnonotus_sinensis_formosae)_Shuangyu.jpg` },
  },
  'sp-drongo': {
    id: 'sp-drongo', file: 'sp-drongo.jpg', width: 1400, height: 933,
    alt: '停在電線上的大卷尾，全身烏黑、長尾末端分叉',
    place: '臺灣', tint: '#7992bb',
    credit: { by: 'Charles J. Sharp', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Black_drongo_(Dicrurus_macrocercus_harterti)_Shuangyu.jpg` },
  },
  'sp-waxwing': {
    id: 'sp-waxwing', file: 'sp-waxwing.jpg', width: 1152, height: 864,
    alt: '在榕樹上吃榕果的朱連雀，有冠羽與黑色過眼線，尾端紅色',
    place: '臺北市', tint: '#a9a5a2',
    credit: { by: '孫鋒 林', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}Bombycilla_japonica,_Taipei,_Taiwan_1.jpg` },
  },
  'sp-hillstream-loach': {
    id: 'sp-hillstream-loach', file: 'sp-hillstream-loach.jpg', width: 1400, height: 1050,
    alt: '觀察缸裡的纓口臺鰍，身體扁平、斑紋細密',
    place: '臺灣', tint: '#687a85',
    credit: { by: '如此甚好', source: 'commons', license: 'CC BY 4.0', licenseUrl: BY4, page: `${C}Formosania_lacustris_-_如此甚好_-_591234956.jpeg` },
  },
  'sp-candidia': {
    id: 'sp-candidia', file: 'sp-candidia.jpg', width: 1400, height: 935,
    alt: '觀察盒裡的臺灣鬚鱲，體側一條藍黑色縱帶',
    place: '臺灣', tint: '#90b0b7',
    credit: { by: 'Yung-Lun Lin', source: 'commons', license: 'CC BY 4.0', licenseUrl: BY4, page: `${C}Candidia_barbata_298292334.jpg` },
  },
  'sp-goby': {
    id: 'sp-goby', file: 'sp-goby.jpg', width: 1400, height: 823,
    alt: '石頭上的短吻紅斑吻鰕虎雄魚，身上密布紅褐色小斑點',
    place: null, tint: '#7a766d',
    credit: { by: 'Andrewbogott', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Rhinogobius_rubromaculatus_male.jpg` },
  },
  'sp-black-firefly': {
    id: 'sp-black-firefly', file: 'sp-black-firefly.jpg', width: 1400, height: 933,
    alt: '夜裡停在草葉上發光的黑翅螢，橙黃色前胸、黑色翅鞘',
    place: '臺灣', tint: '#172c14',
    credit: { by: 'Junyu-K', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}202505_黑翅螢發光特寫_01.jpg` },
  },
  'sp-swinhoe-lizard': {
    id: 'sp-swinhoe-lizard', file: 'sp-swinhoe-lizard.jpg', width: 1400, height: 931,
    alt: '攀在樹幹上的斯文豪氏攀蜥雄蜥，體側黃綠色縱帶、尾巴細長',
    place: null, tint: '#374746',
    credit: spnp('https://www.spnp.gov.tw/ch/florafauna/reptiles/464'),
  },
  /* ---- 2026/12/17 觀霧補充物種（使用者給的名單；Commons 只用 CC BY／CC BY-SA） ---- */
  'sp-plagiogyria': {
    id: 'sp-plagiogyria', file: 'sp-plagiogyria.jpg', width: 1024, height: 768,
    alt: '林下坡地上的華中瘤足蕨，一回羽狀的綠色葉片',
    place: null, tint: '#566a39',
    credit: { by: 'Keisotyo', source: 'commons', license: 'CC BY 4.0', licenseUrl: BY4, page: `${C}Plagiogyria_euphlebia_ookijinoo02.jpg` },
  },
  'sp-thelypteris': {
    id: 'sp-thelypteris', file: 'sp-thelypteris.jpg', width: 1400, height: 1050,
    alt: '樂山林道傾斜樹幹上成叢的縮羽金星蕨',
    place: '觀霧 樂山林道', tint: '#5f5e3f',
    credit: spnp('https://www.spnp.gov.tw/ch/specialreport/latest-news/2527'),
  },
  'sp-usnea': {
    id: 'sp-usnea', file: 'sp-usnea.jpg', width: 1400, height: 933,
    alt: '雲霧森林的枝條上垂掛著大片黃綠色的松蘿',
    place: '南湖大山一帶', tint: '#707740',
    credit: { by: 'Gen Chang HSU', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Wearing_a_long_beard_(Usnea_sp._at_Nanhu_Mountain_area)_Gen-Chang_HSU_017.jpg` },
  },
  'sp-nuthatch': {
    id: 'sp-nuthatch', file: 'sp-nuthatch.jpg', width: 1042, height: 1400,
    alt: '頭朝下攀在長滿地衣的樹幹上的茶腹鳾，藍灰色背、黑色過眼線、淡黃褐色腹部',
    place: '臺灣', tint: '#50513d',
    credit: { by: 'Cataloging Nature', source: 'commons', license: 'CC BY 2.0', licenseUrl: BY2, page: `${C}2014-03-29_Sitta_europaea_formosana_(Eurasian_Nuthatch).jpg` },
  },
  'sp-gentian': {
    id: 'sp-gentian', file: 'sp-gentian.jpg', width: 1400, height: 1118,
    alt: '岩隙間開著藍紫色花的阿里山龍膽，葉片細小密生',
    place: null, tint: '#817a6a',
    credit: { by: "Yel D'ohan", source: 'commons', license: 'CC BY-SA 3.0', licenseUrl: BYSA3, page: `${C}Gentiana_arisanensis.jpg` },
  },
  'sp-dianthus': {
    id: 'sp-dianthus', file: 'sp-dianthus.jpg', width: 1400, height: 1048,
    alt: '粉紫色花瓣先端細裂成流蘇狀的長萼瞿麥',
    place: '臺北花博（栽培）', tint: '#5f624d',
    credit: { by: '阿橋 HQ', source: 'commons', license: 'CC BY-SA 2.0', licenseUrl: BYSA2, page: `${C}長萼瞿麥_Dianthus_superbus_v_longicalycinus_-台北花博_Taipei_Flora_Expo-_(9190650013).jpg` },
  },
  'sp-butterfly-viburnum': {
    id: 'sp-butterfly-viburnum', file: 'sp-butterfly-viburnum.jpg', width: 1400, height: 930,
    alt: '觀霧山椒魚生態中心盛開的臺灣蝴蝶戲珠花，花序外圍一圈白色大花',
    place: '觀霧山椒魚生態中心', tint: '#4e552a',
    credit: spnp('https://www.spnp.gov.tw/ch/specialreport/latest-news/2857'),
  },
  'sp-viburnum-sympodiale': {
    id: 'sp-viburnum-sympodiale', file: 'sp-viburnum-sympodiale.jpg', width: 1400, height: 933,
    alt: '結紅色果實的假繡球，葉片寬卵形、基部心形',
    place: '中國江西 三清山', tint: '#5c6952',
    credit: { by: 'Zhangzhugang', source: 'commons', license: 'CC BY-SA 4.0', licenseUrl: BYSA4, page: `${C}Viburnum_sympodiale_in_Mount_Sanqing_20120708-03.jpg` },
  },
  'sp-ilex': {
    id: 'sp-ilex', file: 'sp-ilex.jpg', width: 1400, height: 887,
    alt: '掛滿長梗紅色小果的刻脈冬青枝條',
    place: null, tint: '#838d6d',
    credit: { by: 'Alpsdake', source: 'commons', license: 'CC BY-SA 3.0', licenseUrl: BYSA3, page: `${C}Ilex_pedunculosa_fruit.jpg` },
  },
} as const satisfies Record<string, Photo>

export type PhotoId = keyof typeof PHOTOS

/** 照片網址：一律接在 Vite 的 base 後面（GitHub Pages 在子路徑底下） */
export function photoUrl(id: PhotoId): string {
  return `${import.meta.env.BASE_URL}photos/${PHOTOS[id].file}`
}

export const ALL_PHOTOS: readonly Photo[] = Object.values(PHOTOS)
