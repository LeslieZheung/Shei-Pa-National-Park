/* 高海拔區（雪山、圈谷、翠池一帶）的代表物種（2026/12/17 使用者：高海拔獨立一區，自己找高山特有種）
   規則同其他區：每一種都要有雪霸處（物種頁、生態專欄、地質資源、新聞）或林業保育署說牠在這一帶的原文；
   形態照 TaiEOL、雪霸處物種頁的原文；特有性、保育等級照 TaiCOL（2026/12/17 查）。
   不借其他區的說法：獼猴、野山羊、臺灣噪眉這三張沿用全站的照片與標註點，但出處全換成雪山的調查。
   找不到可用授權照片的高山物種放在 moreSpecies.ts 的 alpine（文字＋出處）。 */
import { HOTSPOTS, TAIEOL, taicol, type Source, type Species } from './sheipaData.ts'

const SP = 'https://www.spnp.gov.tw/ch/'
const sp = (path: string, quote: string): Source => ({ url: `${SP}florafauna/${path}`, quote })
const col = (id: number, quote: string, note: string): Source => ({ url: `${SP}titlelist/conservation-column/${id}`, quote, note })
const geo = (id: number, quote: string, note: string): Source => ({ url: `${SP}titlelist/geological-resources/${id}`, quote, note })

/** 雪霸生態專欄：雪山哺乳動物（2009 年調查） */
const COL_MAMMAL_2009 = (q: string) => col(1641, q, '雪霸生態專欄：雪山地區哺乳動物調查')
/** 雪霸生態專欄：雪山哺乳動物（2010 年調查） */
const COL_MAMMAL_2010 = (q: string) => col(1713, q, '雪霸生態專欄：雪山地區哺乳動物調查（續）')
/** 雪霸生態專欄：雪山植物開花物候 */
const COL_PHENOLOGY = (q: string) => col(1747, q, '雪霸生態專欄：雪山高山植物開花物候')
/** 雪霸生態專欄：雪山鳥類 */
const COL_BIRDS = (q: string) => col(1748, q, '雪霸生態專欄：雪山鳥類')
/** 雪霸生態專欄：雪山主峰東線的外來植物（文中寫到沿線的植群） */
const COL_ALIEN = (q: string) => col(1673, q, '雪霸生態專欄：雪山主峰東線植群與外來植物')
const GEO_CIRQUE = (q: string) => geo(166, q, '雪霸處 地質資源：雪山圈谷')
const GEO_CUICHI = (q: string) => geo(165, q, '雪霸處 地質資源：可愛的冰斗湖－翠池')
/** 林業保育署 地景保育：雪山 1 號圈谷列冊追蹤資料（PDF） */
export const FOREST_CIRQUE: Source = { url: 'https://www.forest.gov.tw/File.aspx?fno=73031', note: '林業及自然保育署 地景保育：雪山 1 號圈谷列冊追蹤資料' }

export const ALPINE_SPECIES: readonly Species[] = [
  {
    id: 'alpine-juniper',
    name: '玉山圓柏',
    scientificName: 'Juniperus squamata',
    synonyms: ['Juniperus morrisonicola'],
    kind: '植物',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC', note: 'TaiCOL 目前兩筆並存：香青 Juniperus squamata（LC／NLC），以及 2026 年新增的 Juniperus morrisonicola Hayata（尚無中文名與保育資料）；學名與特有性待確認' },
    elevation: { min: 3000, max: null, note: '海拔 3,000 公尺以上的山區（TaiEOL）' },
    ecology:
      '雪山 1 號圈谷的谷底與兩側山坡布滿碎石，碎石間是一叢叢玉山杜鵑與匍匐生長的玉山圓柏；西側的翠池周圍則是臺灣最大的玉山圓柏喬木純林。同一種樹，長在強風處就貼地匍匐，避風處才長成直立的大喬木。',
    photo: 'sp-juniper',
    hotspots: [
      { id: 'leaf', x: 70, y: 18, part: '刺形葉', note: '葉子全是刺形葉，長約 5 公釐，葉基往下延伸。', source: { ...TAIEOL(36895), quote: '葉全為刺形葉，長約5 mm，葉基下延' } },
      { id: 'form', x: 63, y: 42, part: '樹形', note: '強風處的植株匍匐生長，避風處長成直立的大喬木；照片這棵長在岩稜邊，樹幹扭曲。', source: { ...TAIEOL(36895), quote: '於強風處之植物體呈匍匐生長，避風處者成直立之大喬木' } },
    ],
    sources: [
      GEO_CIRQUE('與一叢叢玉山杜鵑及成匍匐狀生長的玉山圓柏'),
      GEO_CUICHI('翠池周圍是台灣最大的玉山圓柏喬木純林'),
      { ...TAIEOL(36895), quote: '生長於海拔3,000 m以上之山區' },
      taicol('Juniperus squamata'),
    ],
  },
  {
    id: 'alpine-rhododendron',
    name: '玉山杜鵑',
    scientificName: 'Rhododendron pseudochrysanthum',
    kind: '植物',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NLC' },
    elevation: { min: null, max: null, note: '高海拔地區的開闊地或林緣（TaiEOL）' },
    ecology:
      '雪霸處的物候調查寫到，玉山杜鵑前一年就開始孕育花苞，盛夏前一一綻開，塞滿整個雪山第一圈谷；登山步道繞著杜鵑叢往上，但每年開花多寡不一定。圈谷裡的碎石坡上，玉山杜鵑和匍匐的玉山圓柏是最常見的灌叢。',
    photo: 'sp-rhodo-pseudo',
    hotspots: [
      { id: 'flower', x: 55, y: 45, part: '花序', note: '10～20 朵花在枝頂排成近繖形的花序，花白色（照片的花帶粉紅）。', source: { ...TAIEOL(41333), quote: '花10-20朵頂生成繖房狀 (近繖形)，白色' } },
      { id: 'bud', x: 75, y: 31, part: '花苞', note: '花苞在前一年就開始孕育。', source: COL_PHENOLOGY('玉山杜鵑早在前一年就開始孕育的花苞一一迸裂') },
      { id: 'leaf', x: 22, y: 80, part: '葉', note: '葉革質，長 2～8 公分、寬 1.5～3.5 公分。', source: { ...TAIEOL(41333), quote: '葉革質，長2-8 cm，寬1.5-3.5 cm' } },
    ],
    sources: [
      COL_PHENOLOGY('塞滿整個雪山第一圈谷'),
      GEO_CIRQUE('與一叢叢玉山杜鵑及成匍匐狀生長的玉山圓柏'),
      { ...TAIEOL(41333), quote: '特有種，高海拔地區開闊地或林緣' },
      taicol('Rhododendron pseudochrysanthum'),
    ],
  },
  {
    id: 'alpine-fir',
    name: '臺灣冷杉',
    scientificName: 'Abies kawakamii',
    kind: '植物',
    endemic: '特有種',
    status: { taiwan: null, iucn: 'NT', redListTw: 'NLC' },
    elevation: { min: 3000, max: null, note: 'TaiEOL：中央山脈 3,000 公尺以上，常成純林；雪山 1 號圈谷大約以 3,600 公尺為界，以下是冷杉林' },
    ecology:
      '雪山主峰東線往上，從針闊葉混合林換成以臺灣冷杉為主的亞寒帶針葉林，登山者叫它「黑森林」。林業署的調查寫到，雪山 1 號圈谷裡大約以海拔 3,600 公尺為界：以下是臺灣冷杉林，以上換成玉山圓柏、玉山杜鵑灌叢與草本植物。',
    photo: 'sp-abies',
    hotspots: [
      { id: 'trunk', x: 17, y: 55, part: '樹幹', note: '大喬木，樹幹直立。', source: { ...TAIEOL(36927), quote: '大喬木，幹直' } },
      { id: 'stand', x: 60, y: 35, part: '純林', note: '常長成整片的純林。', source: { ...TAIEOL(36927), quote: '中央山脈3,000公尺以上地區，常成純林' } },
    ],
    sources: [
      { ...FOREST_CIRQUE, quote: '大約以海拔高度3,600公尺為分界，以下為臺灣冷杉林' },
      COL_ALIEN('為主體的亞寒帶針葉林'),
      { ...TAIEOL(36927), quote: '中央山脈3,000公尺以上地區，常成純林' },
      taicol('Abies kawakamii'),
    ],
  },
  {
    id: 'alpine-sorbus',
    name: '巒大花楸',
    scientificName: 'Sorbus randaiensis',
    kind: '植物',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NLC' },
    elevation: null,
    ecology:
      '雪霸處介紹的高山植物，特產臺灣中部高海拔山區。三六九山莊附近的白木林裡最容易看到：秋天羽狀複葉轉成一片火紅，襯著當年被火燒過的白色冷杉枯木；晚秋果實紅熟。',
    photo: 'sp-sorbus',
    hotspots: [
      { id: 'leaf', x: 40, y: 57, part: '秋葉', note: '秋天羽狀複葉轉紅。', source: sp('plant-resources/414', '在夏季所承接的熱情轉換成這一身火紅的衣裳') },
      { id: 'snag', x: 35, y: 38, part: '白木林', note: '背後的白色枯木是曾被火燒過的冷杉。', source: sp('plant-resources/414', '伴著也曾遭火鳳凰無情襲擊的白色冷杉枯木') },
    ],
    sources: [
      sp('plant-resources/414', '特產臺灣中部高海拔山區'),
      sp('plant-resources/414', '雪山主東峰線369山莊附近白木林'),
      COL_PHENOLOGY('巒大花楸於晚秋之際果紅成熟'),
      taicol('Sorbus randaiensis'),
    ],
  },
  {
    id: 'alpine-edelweiss',
    name: '玉山薄雪草',
    scientificName: 'Leontopodium microphyllum',
    kind: '植物',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NLC' },
    elevation: null,
    ecology: '臺灣特有種。雪霸處的物候專欄稱牠是冰河孑遺植物，和歐洲阿爾卑斯山的小白花（雪絨花）是近親；夏天盛開時像白雪鋪地，因此叫「薄雪草」。',
    photo: 'sp-edelweiss',
    hotspots: [{ id: 'flower', x: 63, y: 40, part: '白色花序', note: '夏季盛開時一片雪白，像白雪鋪在地上，因此叫「薄雪草」。', source: COL_PHENOLOGY('夏季盛放時，便如同白雪鋪地，因此名為「薄雪草」') }],
    sources: [COL_PHENOLOGY('冰河孑遺植物玉山薄雪草'), taicol('Leontopodium microphyllum')],
  },
  {
    id: 'alpine-itzershan-gentian',
    name: '伊澤山龍膽',
    scientificName: 'Gentiana itzershanensis',
    kind: '植物',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NNT' },
    elevation: { min: 2900, max: 3800, note: '雪霸處物種頁' },
    ecology: '臺灣特有種，只分布在雪山山脈的伊澤山、大霸尖山、雪山主東峰等海拔 2,900～3,800 公尺山區。和玉山龍膽一樣開黃花，差在花萼裂片是線形；盛夏常從箭竹叢或石縫間冒出來。',
    photo: 'sp-itzershan-gentian',
    hotspots: [
      { id: 'flower', x: 30, y: 38, part: '花', note: '跟玉山龍膽一樣開黃花，最大的差別在花萼裂片是線形。', source: sp('plant-resources/436', '最大之區別點在於花萼裂片線形') },
      { id: 'season', x: 62, y: 62, part: '花期', note: '盛夏時，常從步道旁的箭竹叢或石縫間鑽出來開花。', source: sp('plant-resources/436', '在盛夏時步道旁可能會從箭竹叢或石縫間鑽出頭來展現嬌美的花容') },
    ],
    sources: [sp('plant-resources/436', '海拔2,900~3,800公尺山區'), taicol('Gentiana itzershanensis')],
  },
  {
    id: 'alpine-rosefinch',
    name: '臺灣朱雀（酒紅朱雀）',
    scientificName: 'Carpodacus formosanus',
    kind: '鳥類',
    endemic: '特有種',
    status: { taiwan: '三級', iucn: 'NT', redListTw: 'NVU' },
    elevation: { min: 1700, max: null, note: '海拔 2,000 公尺以上，2,600 公尺以上較普遍；冬季最低降到 1,700 公尺（臺灣鳥類誌）' },
    ecology:
      '雪霸處的雪山鳥類專欄把牠（舊名酒紅朱雀）列為雪山常見的鳥。雌雄羽色差很多：雄鳥暗朱紅、有白眉，雌鳥全身黑褐色帶縱斑。多在地面活動、不太怕人，停的時候喜歡站在針葉樹頂或突出的岩石上；冬天會往低海拔移動。',
    photo: 'sp-rosefinch',
    hotspots: [
      { id: 'body', x: 45, y: 42, part: '雄鳥羽色', note: '雄鳥全身大致是暗朱紅色，有白色眉斑。', source: { ...TAIEOL(74854), quote: '雄鳥全身大致為暗朱紅色，有白色眉斑' } },
      { id: 'tertial', x: 63, y: 44, part: '三級飛羽', note: '三級飛羽末端白色（雌雄都有）。', source: { ...TAIEOL(74854), quote: '三級飛羽末端白色' } },
      { id: 'bill', x: 34, y: 25, part: '喙', note: '喙鉛灰色。', source: { ...TAIEOL(74854), quote: '喙鉛灰色' } },
    ],
    sources: [
      COL_BIRDS('右為酒紅朱雀雌鳥'),
      { ...TAIEOL(74854), quote: '廣泛分布於海拔 2,000m以上的山區' },
      { ...TAIEOL(74854), quote: '多在地面層活動，不甚懼人' },
      taicol('Carpodacus formosanus'),
    ],
  },
  {
    id: 'alpine-laughingthrush',
    name: '臺灣噪眉（金翼白眉）',
    scientificName: 'Trochalopteron morrisonianum',
    kind: '鳥類',
    endemic: '特有種',
    status: { taiwan: null, iucn: 'NT', redListTw: 'NNT' },
    elevation: null,
    ecology: '雪霸處的雪山鳥類專欄，照片寫「雪山常見的鳥類」，左邊就是牠（舊名金翼白眉）。觀霧那張卡寫的是牠在中海拔的樣子；這裡是同一種在雪山主峰一帶的紀錄。',
    photo: 'sp-laughingthrush',
    hotspots: HOTSPOTS.laughingthrush,
    pairedWith: { id: 'white-whiskered-laughingthrush', note: '觀霧也有臺灣噪眉，觀霧官方粉專列在「地面及灌木草叢」；雪山這張的出處是雪霸處的雪山鳥類專欄。' },
    sources: [COL_BIRDS('左為金翼白眉'), taicol('Trochalopteron morrisonianum')],
  },
  {
    id: 'alpine-vole',
    name: '臺灣高山田鼠',
    scientificName: 'Alexandromys kikuchii',
    synonyms: ['Microtus kikuchii'],
    kind: '哺乳類',
    endemic: '特有種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NNT' },
    elevation: { min: 3000, max: null, note: '雪山調查只在三六九山莊以上捕獲；1940 年的紀錄是 2,400～2,700 公尺（雪霸處）' },
    ecology:
      '高山型的鼠類。雪霸處 2009 年在雪山沿線調查，只在三六九山莊、黑森林、圈谷與雪山山頂捕獲，中海拔樣區都沒有；和 1940 年鹿野忠雄的紀錄相比，分布海拔明顯往上移。喜歡挖地道生活，會吃高山箭竹。',
    photo: 'sp-vole',
    hotspots: [
      { id: 'back', x: 60, y: 40, part: '背毛', note: '體毛長而柔軟，整個背部是均勻的紅褐色。', source: sp('mammals/520', '整個背部呈現一種均衡的紅褐色') },
      { id: 'snout', x: 80, y: 55, part: '吻部', note: '吻部較圓、較短。', source: sp('mammals/520', '吻部較圓短') },
      { id: 'feet', x: 37, y: 63, part: '四肢', note: '四肢淺白色。', source: sp('mammals/520', '四肢為淺白色') },
    ],
    sources: [
      COL_MAMMAL_2009('高山田鼠是屬於高山型鼠類，也因此在369山莊、黑森林、圈谷與雪山山頂高海拔樣區才有所捕獲'),
      COL_MAMMAL_2009('高山田鼠過去分布海拔高度2400 m起至2700 m，而現今則為3000 m以上'),
      sp('mammals/520', '會取食高山箭竹'),
      taicol('Alexandromys kikuchii'),
    ],
  },
  {
    id: 'alpine-field-mouse',
    name: '臺灣森鼠',
    scientificName: 'Apodemus semotus',
    kind: '哺乳類',
    endemic: '特有種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
    elevation: { min: 2100, max: 3886, note: '雪山從登山口約 2,100 公尺到主峰 3,886 公尺都捕獲過（雪霸處）' },
    ecology:
      '雪山調查捕獲數量最多的小型哺乳類，從登山口一路到雪山主峰都有。適應力強，森林下層、高山箭竹草原都住；雪霸處的物種頁特別寫到，登山小屋、工寮旁的垃圾堆最容易捉到牠——山屋的廚餘會改變野生動物的分布。',
    photo: 'sp-field-mouse',
    hotspots: [
      { id: 'ear', x: 38, y: 33, part: '耳殼', note: '耳殼大，突出在毛外。', source: sp('mammals/515', '耳殼大，突出毛被外') },
      { id: 'back', x: 30, y: 22, part: '背毛', note: '背部黑褐色，有些個體偏黃褐。', source: sp('mammals/515', '背部為黑褐色，但有些個體近黃褐色') },
    ],
    sources: [
      COL_MAMMAL_2009('顯示森鼠是高山生態區域中小型哺乳類的優勢物種'),
      sp('mammals/515', '在各山區的登山小屋或工寮的垃圾堆處，本種捕捉率甚高'),
      taicol('Apodemus semotus'),
    ],
  },
  {
    id: 'alpine-sonan-salamander',
    name: '楚南氏山椒魚',
    scientificName: 'Hynobius sonani',
    kind: '兩生類',
    endemic: '特有種',
    status: { taiwan: '一級', iucn: 'EN', redListTw: 'NEN' },
    elevation: { min: 2000, max: 3100, note: '雪山山脈與中央山脈北段，海拔 2,000～3,100 公尺（雪霸處）' },
    ecology: '冰河時期留下來的山椒魚家族一員，住在高海拔針葉林或闊葉林底層、溪流附近，吃小型無脊椎動物。分布在雪山山脈與中央山脈北段，數量十分稀少。',
    photo: 'sp-sonani',
    hotspots: HOTSPOTS.sonani,
    pairedWith: { id: 'sonani-salamander', note: '武陵也介紹楚南氏山椒魚；牠的分布本來就涵蓋雪山山脈的中高海拔，這裡寫的是高海拔森林的一面。' },
    sources: [sp('amphibians/11', '分布於雪山山脈與中央山脈的北段，海拔2000至3100公尺的中高海拔地區原始森林中，數量十分稀少'), taicol('Hynobius sonani')],
  },
  {
    id: 'alpine-sambar',
    name: '臺灣水鹿',
    scientificName: 'Rusa unicolor swinhoii',
    synonyms: ['Cervus unicolor swinhoei'],
    kind: '哺乳類',
    endemic: '特有亞種',
    status: { taiwan: '三級', iucn: null, redListTw: 'NNT', note: '雪霸處物種頁仍寫舊等級（II），以 TaiCOL 為準' },
    elevation: null,
    ecology: '臺灣最大的鹿科動物。雪山沿線的自動相機在 2010 年第一次拍到牠。在高海拔主要吃玉山箭竹、高山芒和紅毛杜鵑，可能隨季節上下遷移；奔跑時揚起尾巴，露出白色的尾部腹面當訊號。',
    photo: 'sp-sambar',
    hotspots: HOTSPOTS.sambar,
    pairedWith: { id: 'formosan-sambar', note: '雪見也有臺灣水鹿；雪山這張的出處是雪山沿線的自動相機調查。' },
    sources: [
      COL_MAMMAL_2010('新發現了3種哺乳動物，分別為水鹿'),
      sp('mammals/539', '在高海拔以玉山箭竹、高山芒及紅毛杜鵑為主食'),
      taicol('Rusa unicolor swinhoii'),
    ],
  },
  {
    id: 'alpine-marten',
    name: '黃喉貂',
    scientificName: 'Martes flavigula chrysospila',
    kind: '哺乳類',
    endemic: '特有亞種',
    status: { taiwan: '三級', iucn: null, redListTw: 'NVU', note: '雪霸處新聞與物種頁寫第 2 級（舊等級），以 TaiCOL 為準' },
    elevation: null,
    ecology:
      '雪霸處在武陵四秀線的新達山屋、桃山山屋周邊用自動相機拍到多張黃喉貂；同一則新聞說，以往在雪山、大霸尖山一年只記錄到 1 張。日行性、善於攀爬，常成對或以家族一起捕食。2009～2010 年雪山主峰線的調查則一直沒有拍到。',
    photo: 'sp-marten',
    hotspots: HOTSPOTS.marten,
    pairedWith: { id: 'yellow-throated-marten', note: '雪見也有黃喉貂（2019 年東洗水山登山口的自動相機）；這張的出處是武陵四秀線山屋周邊的紀錄。' },
    sources: [
      { url: `${SP}specialreport/latest-news/2339`, quote: '在武陵四秀線主要休憩之新達山屋及桃山山屋周邊都記錄到多張保育類動物黃喉貂的影像' },
      sp('mammals/532', '常成對或以家族集體捕食'),
      COL_MAMMAL_2010('迄今調查一些高山型食肉目動物，如黃喉貂及黑熊並未發現'),
      taicol('Martes flavigula chrysospila'),
    ],
  },
  {
    id: 'alpine-serow',
    name: '臺灣野山羊（長鬃山羊）',
    scientificName: 'Capricornis swinhoei',
    kind: '哺乳類',
    endemic: '特有種',
    status: { taiwan: '三級', iucn: 'LC', redListTw: 'NLC' },
    elevation: { min: null, max: 3500, note: '低海拔山麓到 3,500 公尺左右（TaiEOL）；雪山的自動相機拍到圈谷與翠池' },
    ecology: '雪山的自動相機在七卡山莊、3.6K、黑森林、圈谷與翠池都拍到牠，但七卡、3.6K 只有兩三張，雪霸處判斷牠明顯是分布在高海拔的物種；冬天較冷時，在較低處比較容易拍到，可能會隨季節上下移動。',
    photo: 'sp-serow',
    hotspots: HOTSPOTS.serow,
    pairedWith: { id: 'formosan-serow', note: '雪見也有野山羊，雪霸處記載雪見可見牠的活動痕跡；雪山這張的出處是雪山沿線的自動相機調查。' },
    sources: [
      COL_MAMMAL_2009('長鬃山羊在七卡山莊、3.6K、黑森林、圈谷與翠池都有相片紀錄'),
      COL_MAMMAL_2009('長鬃山羊明顯為分布在高海拔的物種'),
      { ...TAIEOL(73527), quote: '從低海拔山麓起至海拔3,500 公尺左右之山區都可見到牠的蹤跡' },
      taicol('Capricornis swinhoei'),
    ],
  },
  {
    id: 'alpine-macaque',
    name: '臺灣獼猴',
    scientificName: 'Macaca cyclopis',
    kind: '哺乳類',
    endemic: '特有種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC', note: '2019 年 1 月 9 日起調整為一般類野生動物' },
    elevation: { min: null, max: 3600, note: '雪山圈谷約 3,600 公尺有相片紀錄，雪霸處說是已知最高的紀錄' },
    ecology: '雪山的自動相機從登山口、七卡山莊、三六九山莊、黑森林一路拍到圈谷和翠池。圈谷海拔約 3,600 公尺，是 2009 年調查時已知臺灣獼猴分布的最高紀錄；1994 年的調查曾在圈谷聽到叫聲，這次才用照片證實。',
    photo: 'sp-macaque',
    hotspots: HOTSPOTS.macaque,
    pairedWith: { id: 'formosan-macaque', note: '雪見也有臺灣獼猴；雪山這張的出處是雪山沿線的自動相機調查。' },
    sources: [
      COL_MAMMAL_2009('尤其是圈谷海拔高達3600 m，是目前已知台灣獼猴族群海拔高度最上限'),
      COL_MAMMAL_2009('本次調查明確證實台灣獼猴可分布至此'),
      taicol('Macaca cyclopis'),
    ],
  },
]

/** 有原文證明在雪山一帶、但還沒有可用授權照片的高山物種（文字＋出處；型別同 moreSpecies.ts 的 MoreItem） */
export const ALPINE_MORE: readonly { name: string; scientificName: string; kind: Species['kind']; text: string; sources: readonly Source[] }[] = [
  {
    name: '雪山藜蘆',
    scientificName: 'Veratrum shuehshanarum',
    kind: '植物',
    text: '臺灣特有種，1988 年才由臺灣大學應紹舜發表為新種。開綠色的花（常見的臺灣藜蘆多是暗紅色花），在雪東線雪山東峰前的箭竹草原間，只有盛夏看得到。（雪霸處物種頁寫作「雪山黎蘆」）',
    sources: [sp('plant-resources/434', '一直到1988年才由台灣大學應紹舜老師發現而發表成新種'), sp('plant-resources/434', '雪東線步道雪山東峰前箭竹草原間'), taicol('Veratrum shuehshanarum')],
  },
  {
    name: '南湖柳葉菜',
    scientificName: 'Epilobium nankotaizanense',
    kind: '植物',
    text: '臺灣特有種，文化資產保存法列的四種珍貴稀有植物之一。林業署的雪山 1 號圈谷列冊資料寫到，圈谷內有多處分布。',
    sources: [{ ...FOREST_CIRQUE, quote: '南湖柳葉菜，在區域內有多處分布' }, taicol('Epilobium nankotaizanense')],
  },
  {
    name: '細葉杜鵑',
    scientificName: 'Rhododendron noriakianum',
    kind: '植物',
    text: '臺灣特有種，葉子是臺灣產杜鵑裡最小的。只分布在梨山到思源埡口一帶的 2,000～3,000 公尺山區，雪霸園區內志佳陽大山、七卡山莊前後都長得很密，又叫「志佳陽杜鵑」。',
    sources: [sp('plant-resources/432', '為台灣產杜鵑中最小者'), sp('plant-resources/432', '如園區內的志佳陽大山、七卡山莊前後均有密集分布'), taicol('Rhododendron noriakianum')],
  },
  {
    name: '臺灣小黃鼠狼',
    scientificName: 'Mustela nivalis formosana',
    kind: '哺乳類',
    text: '臺灣特有亞種，保育類（三級）。雪霸處 2010 年在翠池捕獲；過去只知道牠在塔塔加與合歡山一帶，這是雪山地區的新紀錄。',
    sources: [COL_MAMMAL_2010('我們在翠池捕獲台灣小黃鼠狼'), taicol('Mustela nivalis formosana')],
  },
]

/** 高海拔區的物種卡分在「高山植物」「高山動物」兩個分頁（使用者 2026/12/17：高山切分頁） */
export const ALPINE_PLANT_KINDS: readonly Species['kind'][] = ['植物', '地衣']
export function alpinePageOf(s: Pick<Species, 'kind'>): 'plants' | 'animals' {
  return ALPINE_PLANT_KINDS.includes(s.kind) ? 'plants' : 'animals'
}
