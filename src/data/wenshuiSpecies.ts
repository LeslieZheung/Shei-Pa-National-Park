/* 汶水的代表物種（2026/12/17 使用者：汶水也要有物種介紹，並加入汶水會出現的特有種、特有亞種）
   規則同三個遊憩區：每一種在汶水出現都要有雪霸處的原文（研究報告、電子報、新聞）；
   形態與生態照 TaiEOL、雪霸處物種頁的原文；保育等級、特有性照 TaiCOL。
   生態池的臺灣鬚鱲、短吻紅斑吻鰕虎：雪霸處新聞只寫「原生種鰕虎」沒有列名，
   改用中央社報導裡雪管處的說法（note 寫明）。
   找不到可用授權照片的物種不放進代表物種卡，放在 WENSHUI_MORE（文字＋出處）。 */
import { HOTSPOTS, TAIEOL, taicol, type Source, type Species } from './sheipaData.ts'

const SP = 'https://www.spnp.gov.tw/ch/'
const NEWS_NEST = `${SP}specialreport/latest-news/2353`
const NEWS_POND = `${SP}specialreport/latest-news/3733`
/** 雪霸處 98 年自行研究報告《雪霸國家公園汶水地區及周邊鳥類生態行為調查》（PDF 原文的「鳥」字多處印成「項」，摘句照 PDF） */
const BIRD_REPORT: Source = {
  url: 'https://public-ws.nps.gov.tw/001/upload/oldfile_spnp/resultreport/9828雪霸國家公園汶水地區及周邊鳥類生態調查_m.pdf',
  note: '雪霸處 98 年研究報告：汶水地區及周邊鳥類生態行為調查',
}
/** 表 2-1「汶水地區特有種及特有亞種」的特有亞種欄 */
const BIRD_TABLE_QUOTE = '竹雞、大冠鷲、鳳頭蒼鷹、棕三趾鶉、金背鳩、黃嘴角鴞、大卷尾、黑枕藍鶲、樹鵲、褐頭鷦鶯、白環鸚嘴鵯、白頭翁、紅嘴黑鵯'
const birdTable: Source = { ...BIRD_REPORT, quote: BIRD_TABLE_QUOTE }
/** 雪霸電子報（雪霸處發行，存在內政部網站） */
const epaper = (n: number, quote: string): Source => ({
  url: `https://ws.moi.gov.tw/001/Upload/OldFile_SPNP/Epaper/${n}/index.html`,
  note: `雪霸電子報第 ${n} 期`,
  quote,
})
const CNA: Source = { url: 'https://www.cna.com.tw/news/aloc/202605290193.aspx', note: '中央社報導（雪管處說法，2026/5/29）' }
const sp = (path: string, quote: string): Source => ({ url: `${SP}florafauna/${path}`, quote })

export const WENSHUI_SPECIES: readonly Species[] = [
  {
    id: 'ws-serpent-eagle',
    name: '大冠鷲',
    scientificName: 'Spilornis cheela',
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: '二級', iucn: 'LC', redListTw: null },
    elevation: { min: null, max: 2000, note: '全島海拔 2,000 公尺以下的山地與丘陵（TaiEOL）' },
    ecology: '雪霸處 98 年調查汶水地區鳥類時記錄到的猛禽，報告把牠列為汶水的臺灣特有亞種之一。天氣溫暖時喜歡長時間在空中盤旋，是臺灣日行性猛禽裡最愛鳴叫的一種。',
    photo: 'sp-serpent-eagle',
    hotspots: HOTSPOTS.serpentEagle,
    pairedWith: { id: 'crested-serpent-eagle', note: '觀霧也有大冠鷲，觀霧官方粉專列在「高空飛羽」；汶水在牠分布範圍的中段，觀霧在上緣。' },
    sources: [
      { ...BIRD_REPORT, quote: '大冠鷲(Spilornis cheela)、鳳頭蒼鷹' },
      birdTable,
      { ...TAIEOL(74043), quote: '喜於天氣溫暖時長時間在空中盤旋' },
      { ...TAIEOL(74043), quote: '為臺灣日行性猛禽中最喜歡鳴叫的種類' },
      taicol('Spilornis cheela'),
    ],
  },
  {
    id: 'ws-crested-goshawk',
    name: '鳳頭蒼鷹',
    scientificName: 'Lophospiza trivirgata',
    synonyms: ['Accipiter trivirgatus'],
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: '二級', iucn: 'LC', redListTw: 'NLC' },
    elevation: { min: null, max: 2000, note: '全島海拔 2,000 公尺以下的山地與丘陵（TaiEOL）' },
    ecology: '雪霸處 98 年調查汶水地區鳥類時記錄到的猛禽，列為臺灣特有亞種。牠是臺灣唯一能終年在都會區生活並繁殖的日行性猛禽；大部分時間停在林間，只在天氣暖和時較常飛。',
    photo: 'sp-goshawk',
    hotspots: [
      { id: 'head', x: 54, y: 18, part: '頭部', note: '頭部鼠灰色，後頭有短冠羽。', source: { ...TAIEOL(74039), quote: '頭部鼠灰色，後頭有短冠羽' } },
      { id: 'chest', x: 49, y: 39, part: '胸部', note: '胸部有赤褐色縱紋，兩側比較密。', source: { ...TAIEOL(74039), quote: '胸部佈有赤褐色縱紋，兩側較密' } },
      { id: 'belly', x: 49, y: 52, part: '腹部', note: '腹部密布橫紋。', source: { ...TAIEOL(74039), quote: '腹部密布橫紋' } },
    ],
    sources: [
      { ...BIRD_REPORT, quote: '大冠鷲(Spilornis cheela)、鳳頭蒼鷹' },
      birdTable,
      { ...TAIEOL(74039), quote: '是臺灣唯一能終年在都會區內生息並繁殖的日行性猛禽' },
      { ...TAIEOL(74039), quote: '大部分時間停棲於林間，僅在天氣暖和時較愛飛' },
      { ...TAIEOL(74039), quote: '臺灣廣泛分布於全島海拔2,000公尺以下的山地與丘陵' },
      taicol('Lophospiza trivirgata'),
    ],
  },
  {
    id: 'black-naped-monarch',
    name: '黑枕藍鶲',
    scientificName: 'Hypothymis azurea',
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
    elevation: { min: null, max: null, note: '臺灣低海拔有樹木的郊區或樹林邊緣（TaiEOL）' },
    ecology: '雪霸處在汶水園區的樹上發現一對正在育雛的黑枕藍鶲；管理處的苗圃、宿舍後方和警察隊旁的山溝邊是牠們常出現的地方。常發出嘹亮的「回－回－回－」連續哨音。',
    photo: 'sp-monarch',
    hotspots: [
      { id: 'nape', x: 64, y: 32, part: '頭後黑斑', note: '雄鳥上喙基部和頭後各有一塊黑色區塊，「黑枕」由此得名。', source: { ...TAIEOL(74939), quote: '上喙基部、頭後各有一個黑色區塊' } },
      { id: 'belly', x: 78, y: 52, part: '腹部', note: '腹部和尾下覆羽白色。', source: { ...TAIEOL(74939), quote: '腹部及尾下覆羽白色' } },
      { id: 'nest', x: 60, y: 72, part: '杯狀巢', note: '杯狀的巢築在樹枝分叉的地方。', source: { ...TAIEOL(74939), quote: '杯狀的巢築在樹枝分叉的地方' } },
    ],
    sources: [
      { url: NEWS_NEST, quote: '雪霸處在汶水園區的樹上發現一對正在育雛的黑枕藍鶲' },
      epaper(122, '管理處的苗圃、宿舍後方及警察隊旁的山溝邊，是他們常出現的地方'),
      birdTable,
      { ...TAIEOL(74939), quote: '常發出嘹亮的「回－回－回－」連續哨音' },
      taicol('Hypothymis azurea'),
    ],
  },
  {
    id: 'ws-treepie',
    name: '樹鵲',
    scientificName: 'Dendrocitta formosae',
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: null, iucn: 'LC', redListTw: null },
    elevation: { min: null, max: 2000, note: '平地到海拔 2,000 公尺左右（TaiEOL）' },
    ecology: '汶水地區的冬天，常可看到 3～5 隻樹鵲成小群活動，除了在樹枝上，也會跳到大草坪上啄食；清亮的叫聲是「嘎、嘎」。',
    photo: 'sp-treepie',
    hotspots: HOTSPOTS.treepie,
    pairedWith: { id: 'grey-treepie', note: '觀霧也有樹鵲，觀霧官方粉專列在「地面及灌木草叢」；汶水的樹鵲冬天常跳到大草坪上覓食。' },
    sources: [
      epaper(122, '在汶水地區的冬季，可見到他們成小群約3-5隻一起活動，除了在樹枝上活動外，也可見到他們跳到大草坪上啄食'),
      epaper(122, '只要聽到他們清亮的叫聲「嘎、嘎」'),
      birdTable,
      taicol('Dendrocitta formosae'),
    ],
  },
  {
    id: 'black-bulbul',
    name: '紅嘴黑鵯',
    scientificName: 'Hypsipetes leucocephalus nigerrimus',
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
    elevation: null,
    ecology: '全身黑色、紅嘴紅腳，頭上像頂著龐克頭。叫聲變化多，有時像貓叫「喵～喵～」。汶水地區 9 月進入非繁殖季後就不再出現，到 12 月又有紀錄。',
    photo: 'sp-black-bulbul',
    hotspots: [
      { id: 'crest', x: 26, y: 9, part: '頭頂', note: '全身黑色，頭上的羽毛像龐克頭。', source: epaper(122, '他全身黑色卻又頂著龐克頭的髮型') },
      { id: 'bill', x: 34, y: 12, part: '紅嘴', note: '紅色的嘴，名字就是這樣來的。', source: epaper(122, '顧名思義「紅嘴」就是指他有一個紅色的鳥嘴') },
      { id: 'feet', x: 75, y: 74, part: '紅腳', note: '雙腳和嘴一樣是紅色。', source: epaper(122, '和嘴巴同樣顏色的紅色雙腳') },
    ],
    sources: [
      epaper(122, '汶水地區進入非繁殖季9月後，紅嘴黑鵯不再出現，直到12月又有發現紀錄'),
      epaper(122, '也會有像貓叫一樣的「喵~喵~」'),
      birdTable,
      taicol('Hypsipetes leucocephalus nigerrimus'),
    ],
  },
  {
    id: 'light-vented-bulbul',
    name: '白頭翁',
    scientificName: 'Pycnonotus sinensis',
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
    elevation: null,
    ecology: '臺灣西半部平原和低海拔山區最常見的鳥類之一，後腦杓有一大塊白斑而得名；「巧克力」般的叫聲是早晨合唱的主力。雪霸處 98 年調查把牠列為汶水的臺灣特有亞種之一。',
    photo: 'sp-bulbul',
    hotspots: [
      { id: 'crown', x: 51, y: 18, part: '頭頂', note: '頭頂和頭後白色。', source: { ...TAIEOL(75185), quote: '頭頂與頭後白色' } },
      { id: 'cheek', x: 49, y: 25, part: '眼周與兩頰', note: '眼睛四周和兩頰黑色。', source: { ...TAIEOL(75185), quote: '眼睛四周及兩頰黑色' } },
      { id: 'breast', x: 52, y: 48, part: '胸部', note: '胸部下方白色，隱約帶淺黃色。', source: { ...TAIEOL(75185), quote: '胸部下方白色隱約帶有淺黃色' } },
    ],
    sources: [
      birdTable,
      epaper(121, '白頭翁是台灣西半部平原和低海拔山區最常見的鳥類之一'),
      epaper(121, '最常聽到「巧克力」的鳥叫聲就是他們的典型叫聲'),
      taicol('Pycnonotus sinensis'),
    ],
  },
  {
    id: 'black-drongo',
    name: '大卷尾',
    scientificName: 'Dicrurus macrocercus',
    kind: '鳥類',
    endemic: '特有亞種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
    elevation: { min: null, max: 1000, note: '全島平原及海拔 1,000 公尺以下的淺山（TaiEOL）' },
    ecology: '雪霸處 98 年調查列為汶水的臺灣特有亞種之一。喜歡停在電線、枝頭等視野好的地方守望，見到飛過的昆蟲就飛出追擊；性情兇猛，會主動追擊飛過的猛禽。',
    photo: 'sp-drongo',
    hotspots: [
      { id: 'body', x: 67, y: 24, part: '全身', note: '全身烏黑、帶有光澤。', source: { ...TAIEOL(74770), quote: '全身烏黑帶有光澤' } },
      { id: 'bill', x: 74, y: 33, part: '喙', note: '喙黑色，粗厚強健。', source: { ...TAIEOL(74770), quote: '喙黑色，粗厚強健' } },
      { id: 'tail', x: 15, y: 72, part: '長尾', note: '尾很長，末端較寬、分叉，略微上翹。', source: { ...TAIEOL(74770), quote: '尾甚長，末端較寬、分叉且略上翹' } },
    ],
    sources: [
      birdTable,
      { ...TAIEOL(74770), quote: '多數時間停棲於電線、枝頭、建築物的突出處，伺機出擊獵食' },
      { ...TAIEOL(74770), quote: '會主動追擊空中飛過的猛禽' },
      { ...TAIEOL(74770), quote: '台灣分布於全島平原及海拔1,000公尺以下的淺山地帶' },
      taicol('Dicrurus macrocercus'),
    ],
  },
  {
    id: 'japanese-waxwing',
    name: '朱連雀',
    scientificName: 'Bombycilla japonica',
    kind: '鳥類',
    status: { taiwan: null, iucn: 'NT', redListTw: null, note: '在臺灣是罕見的迷鳥，不在臺灣保育類鳥種名錄（TaiEOL）' },
    elevation: null,
    ecology: '來自北方的罕見迷鳥。2011 年 3 月，雪霸處解說員在遊客中心前方草坪的一棵鳳凰木上發現 6 隻朱連雀，連續觀察將近兩週，牠們偶爾會飛到旁邊的榕樹取食榕果。',
    photo: 'sp-waxwing',
    hotspots: [
      { id: 'crest', x: 27, y: 34, part: '冠羽', note: '頭頂有一簇淡褐色冠羽。', source: { ...TAIEOL(73133), quote: '具有一簇淡褐色冠羽' } },
      { id: 'eye', x: 38, y: 37, part: '過眼線', note: '從上喙基部到冠羽下方有一條黑色過眼線。', source: { ...TAIEOL(73133), quote: '由上喙基一直延伸到冠羽下方有一條黑色過眼線' } },
      { id: 'tail', x: 46, y: 73, part: '尾端紅色', note: '尾羽張開時末端有紅色蠟狀小突起連成一線，所以叫「朱連」雀。', source: epaper(150, '末端為一顆紅色蠟狀小突起且連成一線') },
    ],
    sources: [
      epaper(150, '春寒料峭的三月天，一群罕見的迷鳥—朱連雀，悄悄現身位於苗栗縣大湖鄉的雪霸國家公園管理處'),
      epaper(150, '停了6隻朱連雀，而且連續觀察了將近兩週'),
      epaper(150, '並且會偶而飛到旁邊的榕樹上去取食榕果'),
      { ...TAIEOL(73133), quote: '朱連雀在台灣為罕見的迷鳥' },
      taicol('Bombycilla japonica'),
    ],
  },
  {
    id: 'formosania-lacustris',
    name: '纓口臺鰍',
    scientificName: 'Formosania lacustris',
    kind: '魚類',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NNT' },
    elevation: null,
    ecology: '汶水生態池的本土原生魚，近年受外來魚排擠，雪霸處正在移除外來種。牠喜歡河川中、上游湍急的河段，常用扁平的身體和胸、腹鰭平貼在石頭上，刮食石頭上的藻類。',
    photo: 'sp-hillstream-loach',
    hotspots: [
      { id: 'head', x: 83, y: 57, part: '頭部', note: '胸鰭以前的頭部是扁平的鈍三角形。', source: { ...TAIEOL(53517), quote: '胸鰭以前的頭部呈扁平的鈍三角形' } },
      { id: 'dorsal', x: 46, y: 52, part: '背鰭', note: '背鰭基部短，起點在腹鰭起點的前上方。', source: { ...TAIEOL(53517), quote: '背鰭基部較短，起點在腹鰭起點之前上方' } },
      { id: 'pectoral', x: 64, y: 64, part: '胸鰭', note: '胸鰭寬大而平展，用來平貼在石頭上。', source: { ...TAIEOL(53517), quote: '胸鰭寬大而平展' } },
    ],
    sources: [
      { url: NEWS_POND, quote: '已嚴重排擠纓口臺鰍、中華花鰍等本土原生魚類的生存空間' },
      { ...TAIEOL(53517), quote: '喜好棲息於河川的中、上游湍急的河段' },
      { ...TAIEOL(53517), quote: '常以扁平的身體及胸、腹鰭平貼在石頭上' },
      taicol('Formosania lacustris'),
    ],
  },
  {
    id: 'candidia-barbata',
    name: '臺灣鬚鱲',
    scientificName: 'Candidia barbata',
    kind: '魚類',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NLC' },
    elevation: null,
    ecology: '汶水生態池以本土魚類為主，臺灣鬚鱲是其中之一（雪管處說法）。牠喜歡低溫清澈的水域，游泳能力強，多半在河川中、上游和支流活動。',
    photo: 'sp-candidia',
    hotspots: [
      { id: 'stripe', x: 40, y: 49, part: '體側縱帶', note: '體側從前鰓蓋後緣到尾鰭基部有一條很明顯的藍黑色縱帶。', source: { ...TAIEOL(53584), quote: '體側自前鰓蓋的後緣至尾鰭基部有一極為明顯的藍黑色縱帶' } },
      { id: 'barbel', x: 68, y: 47, part: '紅色觸鬚', note: '口裂末端有一對細小的紅色觸鬚。', source: { ...TAIEOL(53584), quote: '口裂末端有一對細小的紅色觸鬚' } },
    ],
    sources: [
      { ...CNA, quote: '原生態池內以本土魚類為主，包括纓口臺鰍、中華花鰍、臺灣鬚鱲、短吻紅斑吻鰕虎等' },
      { ...TAIEOL(53584), quote: '喜低溫而清澈的水域，游泳能力強，多棲息在河川中、上游及支流' },
      taicol('Candidia barbata'),
    ],
  },
  {
    id: 'rhinogobius-rubromaculatus',
    name: '短吻紅斑吻鰕虎',
    scientificName: 'Rhinogobius rubromaculatus',
    kind: '魚類',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: 'NLC' },
    elevation: null,
    ecology: '汶水生態池的本土魚類之一（雪管處說法）。溪流中、上游的小型底棲魚，常待在小支流或主流的緩流、邊緣水域，以水生昆蟲為食。',
    photo: 'sp-goby',
    hotspots: [
      { id: 'head', x: 81, y: 45, part: '吻部與頰部', note: '吻部、頰部與鰓蓋上有許多紅色或橘紅色斑點。', source: sp('fish/554', '吻部、頰部與鰓蓋上皆有許多紅色或橘紅色斑點') },
      { id: 'body', x: 55, y: 42, part: '體側', note: '身上密布許多紅色或紅褐色的細小斑點。', source: sp('fish/554', '身上密布許多紅色或紅褐色細小斑點') },
      { id: 'tail', x: 14, y: 38, part: '尾鰭', note: '尾鰭有 4～7 列散開的紅色或紅褐色斑點。', source: sp('fish/554', '尾鰭有4~7列散開紅色或紅褐色斑點') },
    ],
    sources: [
      { ...CNA, quote: '原生態池內以本土魚類為主，包括纓口臺鰍、中華花鰍、臺灣鬚鱲、短吻紅斑吻鰕虎等' },
      sp('fish/554', '為溪流中、上游的小型魚類'),
      sp('fish/554', '常棲息在小型的支流裡，或主流區的小分流、緩流區、邊緣水等棲地環境中'),
      sp('fish/554', '肉食性，通常以水生昆蟲為食'),
      taicol('Rhinogobius rubromaculatus'),
    ],
  },
  {
    id: 'black-winged-firefly',
    name: '黑翅螢',
    scientificName: 'Abscondita cerata',
    synonyms: ['Luciola cerata'],
    kind: '昆蟲',
    endemic: '特有種',
    status: { taiwan: null, iucn: null, redListTw: null },
    elevation: { min: null, max: 1700, note: '海拔 1,700 公尺以下山區（TaiEOL）；雪霸電子報寫 1,500 公尺以下' },
    ecology: '每年三月底四月初百合開花時，黑翅螢在汶水遊客中心靠近苗 62 線的溝渠大發生，雪霸處把那裡闢為賞螢步道；為了不干擾螢火蟲，步道不設路燈，改用小紅燈照明。',
    photo: 'sp-black-firefly',
    hotspots: [
      { id: 'pronotum', x: 58, y: 51, part: '前胸背板', note: '前胸背板淡黃色，翅鞘黑色。', source: epaper(103, '前胸背板淡黃色，翅鞘為黑色') },
      { id: 'lantern', x: 51, y: 58, part: '發光器', note: '雄蟲腹部末端有 2 節乳白色發光器。', source: { ...TAIEOL(81089), quote: '腹部末端有2 節乳白色發光器' } },
    ],
    sources: [
      epaper(103, '大約三月底四月初，黑翅螢也開始大發生，在汶水遊客中心靠近苗62線的溝渠，雪霸處特別開闢為賞螢步道'),
      epaper(103, '管理處不設路燈，步道照明改以小紅燈代替'),
      { ...TAIEOL(81089), quote: '分佈於海拔1,700公尺以下山區' },
      epaper(103, '地理之分佈為1500公尺以下之山區'),
      taicol('Abscondita cerata'),
    ],
  },
  {
    id: 'swinhoe-japalura',
    name: '斯文豪氏攀蜥',
    scientificName: 'Diploderma swinhonis',
    synonyms: ['Japalura swinhonis'],
    kind: '爬行類',
    endemic: '特有種',
    status: { taiwan: null, iucn: 'LC', redListTw: 'NLC' },
    elevation: { min: null, max: 1500, note: '全島海拔 1,500 公尺以下（雪霸處物種頁）' },
    ecology: '一年四季都看得到，以夏季最常發現：天熱時常趴在汶水管理處的走道上、建築物水泥柱上曬太陽。雄蜥在其他動物接近時，會做出明顯的「伏地挺身」示威。',
    photo: 'sp-swinhoe-lizard',
    hotspots: [
      { id: 'mouth', x: 18, y: 76, part: '口緣', note: '口腔外緣白色。', source: sp('reptiles/464', '口腔外緣呈白色') },
      { id: 'stripe', x: 40, y: 66, part: '體側縱帶', note: '雄蜥體側的黃綠色縱帶比雌蜥明顯。', source: sp('reptiles/464', '體側黃綠色縱帶較雌體明顯') },
      { id: 'tail', x: 74, y: 9, part: '長尾', note: '尾巴很長，約佔全長的三分之二。', source: sp('reptiles/464', '尾長約佔全長三分之二') },
    ],
    sources: [
      epaper(92, '攀木蜥蜴趴在走道上，或者在建築物水泥柱曬太陽'),
      epaper(92, '攀木蜥蜴一年四季皆可見到，以夏季最常發現'),
      epaper(92, '雄體在其他動物接近時會有明顯的「伏地挺身」示威行為'),
      sp('reptiles/464', '廣布於全島海拔1500公尺以下之地區'),
      taicol('Diploderma swinhonis'),
    ],
  },
]

/** 汶水也有、但找不到可用授權照片的物種：先以文字＋出處列出 */
export const WENSHUI_MORE: readonly { name: string; scientificName: string; kind: Species['kind']; text: string; sources: readonly Source[] }[] = [
  {
    name: '中華花鰍',
    scientificName: 'Cobitis sinensis',
    kind: '魚類',
    text: '汶水生態池的本土原生魚之一。常見於低海拔、水質較清的河川與湖泊砂泥底淺水域。',
    sources: [
      { url: NEWS_POND, quote: '已嚴重排擠纓口臺鰍、中華花鰍等本土原生魚類的生存空間' },
      { ...TAIEOL(53553), quote: '常見於低海拔，水質較清之河川、湖泊砂泥底之淺水域' },
    ],
  },
  {
    name: '臺灣窗螢',
    scientificName: 'Pyrocoelia analis',
    kind: '昆蟲',
    text: '夏、秋兩季出現在汶水管理處的行政區；窗螢的光是持續的，像一盞燈籠，和一閃一閃的黑翅螢不同。',
    sources: [
      epaper(94, '在夏秋兩季，台灣窗螢會出現在行政區'),
      epaper(94, '窗螢類的光線卻是持續性的，有如一盞燈籠'),
    ],
  },
  {
    name: '黃緣螢',
    scientificName: 'Aquatica ficta',
    kind: '昆蟲',
    text: '汶水遊客中心除了常見的黑翅螢，還有黃緣螢等較少見的螢火蟲。幼蟲水生，住在水田、溝渠、水池這類靜水域。',
    sources: [
      epaper(9, '該處汶水遊客中心除了常見的黑翅螢外更有黃緣螢、台灣窗螢等較為少見的種類'),
      { ...TAIEOL(81117), quote: '幼蟲水生，棲息在水田、灌溉溝渠及水池等靜水域環境' },
    ],
  },
]
