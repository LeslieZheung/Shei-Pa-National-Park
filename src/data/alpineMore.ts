/* 高海拔區新分頁的資料（使用者 2026/12/17：高山切分頁、照官網加深加廣）：山岳、登山安全、植群帶、花期、動物調查、保育研究。
   只用官方網站，每一句都有出處與一字不差的原文；查不到的不寫。 */
import type { PhotoId } from './photos.ts'
import type { AlpineFact } from './alpineData.ts'
import type { Source } from './sheipaData.ts'

/** photo：點卡片才展開的照片（使用者 2026/12/17：文字按下去要有照片） */
export type Peak = { name: string; elevation: number; route: string; facts: readonly AlpineFact[]; photo?: PhotoId }
export type FactGroup = { topic: string; facts: readonly AlpineFact[] }
export type Zone = { name: string; range: string; plants: readonly string[]; facts: readonly AlpineFact[] }
export type Bloom = { name: string; months: readonly number[]; label: string; source: Source }

export const PEAKS: readonly Peak[] = [
  {
    name: '雪山主峰',
    photo: 'peak-xueshan',
    elevation: 3886,
    route: '雪山主峰線（雪東線）、聖稜線、雪劍線',
    facts: [
      { text: '雪霸處雪山主峰線頁列雪山海拔3886公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route', quote: '雪山3886公尺、雪山東峰3201公尺、雪山北峰3703公尺' } },
      { text: '雪東線是攀登雪山主峰最便捷的途徑，一般安排三天兩夜。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route', quote: '登山隊伍只要安排三天兩夜的行程，便可利用此登峰途徑，往返雪山主峰' } },
      { text: '泰雅語稱雪山為Hagay，意思是礫石。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/573', quote: 'Hagay族語解為「礫石」', note: '雪霸處 山川史蹟傳統名稱' } },
      { text: '1915年日治測量隊循志佳陽大山稜線完成雪山主峰首登。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/zhijiayang-route', quote: '循 志佳陽大山稜線完成雪山主峰的首登與測量' } },
      { text: '雪山1號圈谷位於主峰東北方，開口朝東北。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/166', quote: '雪山1號圈谷位於雪山主峰的東北方，形狀呈長橢圓形，開口朝向東北' } },
      { text: '翠池海拔3,520公尺，是台灣海拔最高的高山湖泊。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: '海拔3,520公尺，是台灣海拔最高的高山湖泊' } },
    ],
  },
  {
    name: '雪山北峰',
    photo: 'peak-xueshan-beifeng',
    elevation: 3703,
    route: '聖稜線（雪山主峰線頁亦列）',
    facts: [
      { text: '聖稜線頁列雪山北峰海拔3703公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/holy-ridge-route', quote: '雪山北峰3703公尺' } },
      { text: '聖稜線上雪山主峰到雪山北峰之間的稜脊在3,580公尺以上。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/holy-ridge-route', quote: '從雪山主峰到雪山北峰之間的稜脊，更在3,580公尺上' } },
    ],
  },
  {
    name: '大霸尖山',
    photo: 'peak-dabajianshan',
    elevation: 3492,
    route: '大霸線、大霸北稜線、聖稜線',
    facts: [
      { text: '大霸線頁列大霸尖山3492公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/dabajian-route', quote: '大霸尖山3492公尺、小霸尖山3418公尺' } },
      { text: '外形像一個很大的岩石酒桶，由變質砂岩構成。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/163', quote: '好像一個很大的岩石酒桶，這個岩石酒桶是變質砂岩所構成' } },
      { text: '大霸尖山呈桶狀，主要是受砂岩中節理的發育所控制。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/163', quote: '大霸尖山山形呈桶狀之原因，主要受砂岩中節理的發育所控制' } },
      { text: '五峰、尖石、泰安的泰雅族與賽夏族奉大霸尖山為祖先發祥地。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/atayal/170', quote: '以及苗栗縣泰安鄉的泰雅族都奉大霸尖山為祖先發祥之地' } },
      { text: '傳說賽夏族祖先發源於大霸尖山。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/saisiyat/174', quote: '傳說賽夏族的祖先發源發大霸尖山' } },
      { text: '泰雅語稱Papak wa’a，papak是耳朵。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/570', quote: 'papak耳朵；wa’a並不詳知其意', note: '雪霸處 山川史蹟傳統名稱' } },
      { text: '大霸尖山1927年首次有登山者登頂。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/dabajian-route', quote: '大霸尖山自從1927年首次印上岳人足跡以來' } },
      { text: '內政部公告的雪霸國家公園禁止事項：禁止攀登大霸尖山霸頂。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/regulations-and-administrative-guidance/655', quote: '十一、禁止攀登大霸尖山霸頂。', note: '雪霸國家公園區域內禁止事項（內政部公告）' } },
      { text: '登大霸尖山須於5日前到一站式服務網申請生態保護區許可。', source: { url: 'https://www.spnp.gov.tw/ch/listicle/faq', quote: '登大霸尖山之山友須於5日前至「臺灣登山申請一站式服務網」網站申請進入生態保護區許可', note: '雪霸處 常見問答' } },
    ],
  },
  {
    name: '小霸尖山',
    photo: 'peak-xiaobajianshan',
    elevation: 3418,
    route: '大霸線',
    facts: [
      { text: '小霸尖山高3,418公尺，在大霸尖山西南方約700公尺。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/163', quote: '小霸尖山高度3,418公尺，在大霸尖山西南方約700公尺處' } },
      { text: '泰雅語稱Katu，意為階梯，形容塔型階層山形。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/617', quote: 'Katu解「階梯」，此山外型自然形成塔型階層狀得名', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '品田山',
    photo: 'peak-pintianshan',
    elevation: 3524,
    route: '武陵四秀線、聖稜線',
    facts: [
      { text: '武陵四秀中最西的是品田山，3,524公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '由西至東，依序是品田山(3,524公尺)' } },
      { text: '泰雅語稱rgyax Traka，形容是眺望四周視野最好的山。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/614', quote: '形容此山頂是暸望四處周邊山林河川最好的視野山座', note: '雪霸處 山川史蹟傳統名稱' } },
      { text: '聖稜O型縱走會從品田山西側垂降品田斷崖。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/holy-ridge-route', quote: '在縱走武陵四秀後，直接從品田山西側垂 降品田斷崖' } },
    ],
  },
  {
    name: '桃山',
    photo: 'peak-taoshan',
    elevation: 3325,
    route: '武陵四秀線',
    facts: [
      { text: '武陵四秀線介紹文列桃山3,325公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '池有山(3,303公尺)、桃山(3,325公尺)與喀拉業山(3,133公尺)' } },
      { text: '從武陵農場往北望，桃形的俊秀山頭就是桃山。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '視野盡頭那座俊秀的桃形山頭，就是桃山' } },
      { text: '泰雅語h’bun Tqirux，tqirux是桃子。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/613', quote: 'h’bun指山谷；tqirux為果類的桃子。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '池有山',
    photo: 'peak-chiyoushan',
    elevation: 3303,
    route: '武陵四秀線',
    facts: [
      { text: '武陵四秀線頁列池有山3303公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '池有山3303公尺、品田山3524公尺' } },
      { text: '泰雅語名為 rgyx Sqsya。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/594', quote: 'rgyx Sqsya', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '喀拉業山',
    photo: 'peak-kalayeshan',
    elevation: 3133,
    route: '武陵四秀線',
    facts: [
      { text: '武陵四秀最東邊是喀拉業山，3,133公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/wuling-four-beauties-route', quote: '桃山(3,325公尺)與喀拉業山(3,133公尺)' } },
      { text: '泰雅語Haga，意思是亂石區。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/593', quote: 'Haga族語解為「亂石區」，指此山為亂石堆積的區域。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '志佳陽大山',
    photo: 'peak-zhijiayang',
    elevation: 3345,
    route: '志佳陽線',
    facts: [
      { text: '志佳陽大山海拔3,345公尺，基點在東南的3,289公尺峰上。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/zhijiayang-route', quote: '志佳陽大山，海拔3,345公尺，基點位於東南的3,289公尺峰上' } },
      { text: '東南草坡凹谷有瓢簞池。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/zhijiayang-route', quote: '東南草坡凹谷有瓢簞池，擁有山光水色之美' } },
      { text: '泰雅語bbu Smataq，smataq指取樹皮搭建獵寮。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/603', quote: 'bbu指山頂；smataq指取樹皮搭建山屋(獵寮)。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '大劍山',
    photo: 'peak-dajianshan',
    elevation: 3594,
    route: '雪劍線',
    facts: [
      { text: '雪劍線頁列大劍山3594公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-route', quote: '大劍山3594公尺、劍山(小劍山)3253公尺、佳陽山3314公尺' } },
      { text: '大劍稜脈稜線上沒有山屋、水源也缺，少有隊伍縱走。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-route', quote: '稜線之上沒有山屋，水源也缺，再加上登山口海拔低' } },
      { text: '泰雅語rgyax Qramay，指不生樹的岩石區。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/602', quote: 'qramay為不生樹的岩石區（岩盤）。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '劍山（小劍山）',
    photo: 'peak-jianshan',
    elevation: 3253,
    route: '雪劍線',
    facts: [
      { text: '雪劍線頁將劍山標為小劍山，3253公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xuejian-route', quote: '劍山(小劍山)3253公尺' } },
      { text: '泰雅語rgyax Blihun，Blihun指門或通道。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/615', quote: 'Blihun指門或通道。意指1.太陽日落軌道的通門', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '雪山東峰',
    photo: 'peak-xueshan-dongfeng',
    elevation: 3201,
    route: '雪山主峰線',
    facts: [
      { text: '雪山主峰線頁列雪山東峰 3,201 公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route', quote: '雪山3886公尺、雪山東峰3201公尺、雪山北峰3703公尺' } },
      { text: '從雪山登山口到雪山東峰單程 5.1 公里。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-main-peak-route', quote: '雪山10.9公里(單程)；雪山東峰5.1公里(單程)' } },
      { text: '泰雅語意指太陽升起方位的山峰。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/609', quote: 'htagn族語解為「日出的」；wagi係指太陽。意旨太陽升起方位的山峰。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '火石山',
    photo: 'peak-huoshishan',
    elevation: 3310,
    route: '雪山西稜線',
    facts: [
      { text: '雪山西稜線頁列火石山3310公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-west-ridge-route', quote: '火石山3310公尺、頭鷹山3510公尺、大雪山3530公尺、中雪山3173公尺' } },
      { text: '泰雅語名rgyax Pibahang，意指後人新取的名稱。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/585', quote: 'Pibahang詞解「更換」，意旨為後人新取名的山座名稱。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '頭鷹山',
    photo: 'peak-touyingshan',
    elevation: 3510,
    route: '雪山西稜線',
    facts: [
      { text: '雪山西稜線頁列頭鷹山3510公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-west-ridge-route', quote: '頭鷹山(3,510公尺)' } },
      { text: '泰雅語tunux Kwalit，山頭像老鷹的頭。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/580', quote: '此山頭形狀酷像老鷹的頭而命名。', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
  {
    name: '大雪山',
    photo: 'peak-daxueshan',
    elevation: 3530,
    route: '雪山西稜線',
    facts: [
      { text: '雪山西稜線頁列大雪山3530公尺。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-west-ridge-route', quote: '大雪山(3,530公尺)' } },
      { text: '西稜登山口在230林道28.5K，921地震後無法通行車輛。', source: { url: 'https://www.spnp.gov.tw/ch/mountaininfo/xueshan-west-ridge-route', quote: '由於受921大地震影響,目前無法通行車輛。' } },
      { text: '泰雅語Tapasan，意為風向氣流撞擊的地方。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/559', quote: '族語解為「風向氣流撞擊的地方」', note: '雪霸處 山川史蹟傳統名稱' } },
    ],
  },
]

export const SAFETY: readonly FactGroup[] = [
  {
    topic: '入園申請與床位',
    facts: [
      { text: '進入國家公園生態保護區需先申請國家公園入園許可；路線進入山地管制區還要另申請入山許可證。', source: { url: 'https://hike.taiwan.gov.tw/web_illustrate.aspx', quote: '進入玉山、太魯閣、雪霸國家公園生態保護區需先申請【國家公園入園許可】', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '雪霸入園須在入園日前5日至前2個月、每日07:00-23:00提出。', source: { url: 'https://hike.taiwan.gov.tw/notice_a7.aspx', quote: '入園日前 5 日至入園日前 2 個月每日 07:00-23:00 提出', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '走傳統路線以外的生態保護區範圍，要在入園日前10個工作日附計畫書申請。', source: { url: 'https://hike.taiwan.gov.tw/notice_a7.aspx', quote: '應檢附計畫書於入園日前10個工作日來函', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '領隊須為成年人；未成年隊員要上傳家長同意書。', source: { url: 'https://hike.taiwan.gov.tw/notice_a7.aspx', quote: '領隊需為成年人，並能承擔整體登山隊伍安危。', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '雪霸床位由系統每晚23:00統一排定，床位不足者候補，仍無床位則入園前5日自動退件。', source: { url: 'https://hike.taiwan.gov.tw/notice_a7.aspx', quote: '系統將統計每日釋出之床位總數於每晚23:00統一排定', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '無法前往時應於入園前5日上網自行註銷入園申請。', source: { url: 'https://hike.taiwan.gov.tw/notice_a7.aspx', quote: '如無法依申請時間前往時，應於入園前5日上網自行註銷入園申請。', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '大霸尖山國家步道九九山莊每日開放150床。', source: { url: 'https://hike.taiwan.gov.tw/notice_b7.aspx', quote: '本步道指定宿營地點為九九山莊，開放民眾申請床位數計150床', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '雪霸園區多為泰雅族及賽夏族社群的傳統領域，建議聘在地族人擔任嚮導。', source: { url: 'https://hike.taiwan.gov.tw/notice_a7.aspx', quote: '請充分認知本園區多為泰雅族及賽夏族眾社群之傳統領域', note: '臺灣登山申請一站式服務網（國家公園署）' } },
    ],
  },
  {
    topic: '高山症',
    facts: [
      { text: '台灣幾乎沒有調適行程，多數人超過2,500公尺會出現高山症狀。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/important-notes/120', quote: '所以大部份的人在超過2,500公尺的高度後便會出現高山症狀' } },
      { text: '緩慢上升、讓身體適應是預防高山症最重要的準則。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/important-notes/120', quote: '預防勝於治療，緩慢上升，讓身體有足夠的時間去適應高度的變化' } },
      { text: '最好最安全的處理原則就是下降，症狀惡化至少下降1,000公尺。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/important-notes/120', quote: '任何的高山症最好最安全的處理原則就是「下降」、「下降」再「下降」' } },
      { text: '有高山症症狀的人不可被單獨留下。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/important-notes/120', quote: '不管有任何藉口，都不可以將有高山症徵狀的人員單獨留下。' } },
    ],
  },
  {
    topic: '失溫與雪季',
    facts: [
      { text: '衣著採排汗層、保暖層、保護層三層式穿法，排汗層不要用棉質。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/important-notes/119', quote: '把握三層式穿法的原則-排汗層、保暖層、保護層。' } },
      { text: '雪霸處提醒雪季低溫與風寒效應具高度致命性，曾發生疑似失溫山難。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3621', quote: '雪季登山風險極高，低溫與風寒效應具高度致命性' } },
      { text: '116年雪季管理期為1月1日至3月31日，入園須線上申請並附雪攀裝備及技術自我檢查表。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3879', quote: '116年度雪季期間自1月1日起至3月31日止為雪季管理期' } },
      { text: '雪季申請聖稜線的隊伍建議3人以上，並附登山安全管理評估表。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3879', quote: '雪季期間申請聖稜線隊伍建議應3人以上' } },
      { text: '115年雪季公告：登山口查核文件，領隊未到場或不符規定將取消全隊入園資格。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3621', quote: '若領隊未到場或不符規定者，將取消全隊入園資格' } },
    ],
  },
  {
    topic: '颱風',
    facts: [
      { text: '中央氣象署發布海上颱風警報時，雪霸處全面禁止進入生態保護區，已核發的入園許可證失效。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3835', quote: '本處自前開警報發布起全面禁止進入本園生態保護區及其他管制區域活動' } },
      { text: '行程接近颱風影響期間應提早取消或改期，不要勉強出發。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3774', quote: '若行程時間接近颱風影響期間，請提早取消或改期，不要勉強出發。' } },
    ],
  },
  {
    topic: '通訊與緊急聯絡',
    facts: [
      { text: '山區部分路段通訊不良，應攜帶衛星定位或通訊設備，使用國家公園登山APP報平安。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3621', quote: '請務必攜帶衛星定位或通訊設備' } },
      { text: '在山上的隊伍手機訊號不好時，仍要定時跟留守人回報安全。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3774', quote: '仍請定時跟留守人回報安全' } },
      { text: '一站式服務網列出雪霸緊急聯絡單位，例如武陵管理站(04) 2590-1316。', source: { url: 'https://hike.taiwan.gov.tw/notice_a9.aspx', quote: '武陵管理站 Wuling Management Station (04) 2590-1316', note: '臺灣登山申請一站式服務網（國家公園署）' } },
      { text: '急救聯絡單位包含保七總隊第五大隊武陵小隊等。', source: { url: 'https://hike.taiwan.gov.tw/notice_a9.aspx', quote: '保七總隊第五大隊武陵小隊 Baoqi Corps of the Wuling Squadron', note: '臺灣登山申請一站式服務網（國家公園署）' } },
    ],
  },
  {
    topic: '無痕山林與禁止事項',
    facts: [
      { text: '落實無痕山林：垃圾、廚餘與食物自行帶下山，避免野生動物依賴人類食物。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3834', quote: '請務必落實無痕山林原則，將垃圾、廚餘及食物等自行妥善攜帶下山' } },
      { text: '遵守無痕山林守則，在步道上不走捷徑。', source: { url: 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3584', quote: '遵守無痕山林守則，在步道上行走不走捷徑' } },
      { text: '如廁應遠離山屋及水源至少五十公尺並挖貓坑，不可生營火。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/important-notes/119', quote: '上廁所應遠離山屋及水源至少五十公尺，並挖貓坑掩埋。 不可生營火。' } },
      { text: '未經核准禁止在營地或露營區以外露營；進出生態保護區不得任意變更核准路線。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/regulations-and-administrative-guidance/655', quote: '十三、進出生態保護區禁止任意變更核准路線或行程。', note: '雪霸國家公園區域內禁止事項（內政部公告）' } },
    ],
  },
]
export const ZONES: readonly Zone[] = [
  {
    name: '溫帶針闊葉混交林（雪東線下段）',
    range: '登山口約 2,140 公尺起',
    plants: ['殼斗科', '松科', '臺灣二葉松', '細葉杜鵑'],
    facts: [
      { text: '雪東線下段是殼斗科與松科混生的溫帶針闊葉混交林。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1673', quote: '以殼斗科(Fagaceae)、松科(Pinaceae)植物混合而生的溫帶針闊葉混交林' } },
      { text: '細葉杜鵑在七卡山莊前後密集分布，分布海拔約 2,000～3,000 公尺。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/432', quote: '僅分布於梨山至思源啞口海拔 2,000～3,000公尺山區' } },
    ],
  },
  {
    name: '玉山箭竹／高山芒草原（火後植相）',
    range: '雪東線火燒後的草原',
    plants: ['玉山箭竹', '高山芒', '臺灣百合', '巒大花楸'],
    facts: [
      { text: '雪東線上有玉山箭竹與高山芒在火燒後形成的草原。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1673', quote: '高山芒(Miscanthus transmorrisonensis)於火後所形成的草原植相' } },
      { text: '玉山箭竹是過去冷杉林遭火災後的先驅植被。', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=201102', quote: '他們是過去冷杉林遭遇火災後的先驅植被', note: '國家公園署 生態旅遊尋寶地圖' } },
      { text: '369 山莊後方有大片點綴臺灣百合的玉山箭竹草地。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '369山莊後整片鑲著雍容臺灣百合的玉山箭竹地毯' } },
    ],
  },
  {
    name: '臺灣冷杉林（黑森林）',
    range: '約 2,800～3,500 公尺（林業保育署）',
    plants: ['臺灣冷杉', '玉山箭竹', '山酢醬草', '臺灣愛冬葉', '川上氏小蘗'],
    facts: [
      { text: '雪霸自然保護區內的冷杉林廣泛分布在海拔 2,800～3,500 公尺。', source: { url: 'https://www.forest.gov.tw/0008037', quote: '本區內的冷杉林廣泛分布於2800～3500公尺之間', note: '林業保育署 雪霸自然保護區（民國 115 年 4 月 13 日公告廢止）' } },
      { text: '臺灣冷杉常形成大面積純林，就是一般說的「黑森林」，雪山主峰東側的最有名。', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=201102', quote: '雪山主峰東側的黑森林最為著名', note: '國家公園署 生態旅遊尋寶地圖' } },
      { text: '臺灣冷杉是臺灣分布最高的常綠針葉樹種，生長在低溫濕冷的環境。', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=201102', quote: '是台灣分布最高的常綠針葉樹種', note: '國家公園署 生態旅遊尋寶地圖' } },
      { text: '國家公園署生態旅遊頁另寫雪霸海拔 3,000～3,600 公尺的森林以冷杉為主。', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=201102', quote: '海拔3000-3600公尺的區域，森林以冷杉為主，最有名的是三六九山莊的黑森林', note: '國家公園署 生態旅遊尋寶地圖' } },
      { text: '雪山一號圈谷以約海拔 3,600 公尺為界，以下是臺灣冷杉林。', source: { url: 'https://www.forest.gov.tw/file/73031', quote: '以下為臺灣冷杉林，以上為高山植群帶', note: '林業保育署 地景保育：雪山 1 號圈谷列冊追蹤資料' } },
    ],
  },
  {
    name: '玉山圓柏林與玉山圓柏／玉山杜鵑灌叢（高山植群帶）',
    range: '1 號圈谷約 3,600 公尺以上',
    plants: ['玉山圓柏', '玉山杜鵑', '臺灣冷杉'],
    facts: [
      { text: '林線以上的高山植群帶以玉山圓柏、玉山杜鵑灌叢和草本植物為主。', source: { url: 'https://www.forest.gov.tw/file/73031', quote: '高山植群帶則以玉山圓柏與玉山杜鵑灌叢及草本植物為主', note: '林業保育署 地景保育：雪山 1 號圈谷列冊追蹤資料' } },
      { text: '主峰附近有玉山杜鵑與玉山圓柏組成的矮盤灌叢。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1673', quote: '和玉山圓柏(Juniperus squamata)所組成的矮盤灌叢' } },
      { text: '雪山主峰到下翠池是雪山地區玉山圓柏林最大宗的地方。', source: { url: 'https://www.forest.gov.tw/File.aspx?fno=63029', quote: '雪山主峰至下翠池地區為雪山地區玉山圓柏林之最大宗', note: '林業保育署 翠池玉山圓柏調查報告' } },
      { text: '雪霸自然保護區海拔 2,800 公尺以上，玉山圓柏與臺灣冷杉林是全臺最具代表性的群落。', source: { url: 'https://www.forest.gov.tw/0008037', quote: '即玉山圓柏與臺灣冷杉林', note: '林業保育署 雪霸自然保護區（民國 115 年 4 月 13 日公告廢止）' } },
      { text: '玉山圓柏的根群能積聚土壤，對高山水土保持貢獻很大。', source: { url: 'https://www.forest.gov.tw/0008037', quote: '玉山圓柏根群積聚土壤，對臺灣高山之水土保持貢獻很大。', note: '林業保育署 雪霸自然保護區（民國 115 年 4 月 13 日公告廢止）' } },
    ],
  },
  {
    name: '高山寒原與碎石坡植物',
    range: '雪山翻白草：3,700 公尺以上',
    plants: ['雪山翻白草', '雪山馬蘭', '臺灣山芥菜', '玉山薄雪草', '伊澤山龍膽', '雪山黎蘆'],
    facts: [
      { text: '雪山翻白草分布在海拔 3,700 公尺以上向陽的裸露岩屑地。', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=204166', quote: '分布於海拔3700公尺以上，在雪山、中央山脈可見，棲地類型為向陽的裸露岩屑地', note: '國家公園署 生態旅遊尋寶地圖' } },
      { text: '雪山寒原有許多冰河孑遺物種，玉山圓柏是其中之一。', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=204166', quote: '雪山寒原有許多冰河孑遺的物種，玉山圓柏就是其中之一', note: '國家公園署 生態旅遊尋寶地圖' } },
      { text: '碎石坡環境貧瘠惡劣，雪山翻白草、臺灣山芥菜照樣開出黃花。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '碎石坡貧瘠惡劣的環境下，雪山翻白草、臺灣山芥菜花開得鮮黃' } },
      { text: '伊澤山龍膽只分布在雪山山脈海拔約 2,900～3,800 公尺的山區。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/436', quote: '雪 山主東峰等海拔2,900~3,800公尺山區' } },
      { text: '玉山薄雪草是冰河孑遺植物，和阿爾卑斯山的小白花是近親。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '冰河孑遺植物玉山薄雪草，是幾萬公里外歐洲阿爾卑斯山上' } },
    ],
  },
]

/** 花期：months 是畫在表上的月份；原文只寫「夏季」「盛夏」的，照原文寫在 label（夏季＝6～8 月、盛夏＝7～8 月，示意） */
export const BLOOM: readonly Bloom[] = [
  { name: '玉山杜鵑', months: [4, 5, 6], label: '4～6 月（生態旅遊頁所列月份）', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=202908', quote: '玉山杜鵑 玉山國家公園｜雪霸國家公園｜太魯閣國家公園｜陽明山國家公園 4月｜5月｜6月', note: '國家公園署 生態旅遊尋寶地圖' } },
  { name: '紅毛杜鵑', months: [5], label: '5 月（物候專欄）', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '一叢叢嫣紫的紅毛杜鵑點綴，原本望之腿軟暈眩的哭坡' } },
  { name: '雪山翻白草', months: [6, 7, 8], label: '6～8 月（生態旅遊頁所列月份）', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=204166', quote: '雪霸國家公園｜太魯閣國家公園 6月｜7月｜8月', note: '國家公園署 生態旅遊尋寶地圖' } },
  { name: '臺灣山芥菜', months: [9], label: '9 月（物候專欄）', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '碎石坡貧瘠惡劣的環境下，雪山翻白草、臺灣山芥菜花開得鮮黃' } },
  { name: '雪山馬蘭', months: [6, 7], label: '六、七月（生態旅遊頁）', source: { url: 'https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=204166', quote: '當六、七月造訪雪東線、雪山圈谷時', note: '國家公園署 生態旅遊尋寶地圖' } },
  { name: '玉山薄雪草', months: [6, 7, 8], label: '夏季盛開', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '夏季盛放時，便如同白雪鋪地，因此名為「薄雪草」' } },
  { name: '雪山藜蘆', months: [7, 8], label: '盛夏', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/434', quote: '只有在盛夏的雪山地區才有緣與它見面喔' } },
  { name: '伊澤山龍膽', months: [7, 8], label: '盛夏', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/plant-resources/436', quote: '在盛夏時步道旁可能會從箭竹叢或石縫間鑽出頭來展現嬌美的花容' } },
  { name: '臺灣愛冬葉', months: [8], label: '夏天為主花期（物候專欄記在 8 月）', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1747', quote: '夏天為主花期，怎名為愛冬呢' } },
]

export const SURVEYS: readonly { group: string; facts: readonly AlpineFact[] }[] = [
  {
    group: '自動相機拍到的哺乳類',
    facts: [
      { text: '2009～2010 年在雪山主峰線用自動相機共拍到 12 種哺乳動物。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '所以由2009年至2010年，一共拍到12種哺乳動物的有效照片' } },
      { text: '照片數量以山羌、長鬃山羊、臺灣獼猴最多，其中山羌最優勢。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '以山羌、長鬃山羊與台灣獼猴數量最多，其中又以山羌最為優勢' } },
      { text: '2010 年新拍到水鹿、白鼻心與臺灣野豬。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '分別為水鹿（Cervus unicolor swinhoei）、白鼻心（Paguma larvata taivana）與台灣野豬' } },
      { text: '長鬃山羊主要在黑森林以上活動，冬天較冷時較容易在低處拍到。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '長鬃山羊雖然從七卡山莊以上都有分布，但是主要還是以黑森林以上為主' } },
      { text: '調查期間沒有發現黃喉貂與臺灣黑熊，原因尚待長期調查。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '如黃喉貂及黑熊並未發現，特別是明星物種台灣黑熊' } },
      { text: '圈谷海拔約 3,600 公尺有臺灣獼猴紀錄，是已知族群海拔最高的地方。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1641', quote: '尤其是圈谷海拔高達3600 m，是目前已知台灣獼猴族群海拔高度最上限' } },
    ],
  },
  {
    group: '小型哺乳類與蝙蝠',
    facts: [
      { text: '2009～2010 年共捕獲 9 種小型哺乳動物，優勢種是森鼠、高山田鼠與黑腹絨鼠。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '最為優勢的小型哺乳動物為森鼠、高山田鼠與黑腹絨鼠' } },
      { text: '和 1940 年相比，高山田鼠的分布海拔從 2,400～2,700 公尺升到 3,000 公尺以上。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1641', quote: '高山田鼠過去分布海拔高度2400 m起至2700 m，而現今則為3000 m以上' } },
      { text: '2010 年 6 月在黑森林捕獲姬管鼻蝠，是第一筆海拔 3,000 公尺以上的蝙蝠紀錄。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1713', quote: '此比資料為第一筆超過海拔3000公尺的蝙蝠記錄' } },
    ],
  },
  {
    group: '臺灣水鹿',
    facts: [
      { text: '水鹿是臺灣最大的鹿科動物，在高海拔以玉山箭竹、高山芒和紅毛杜鵑為主食。', source: { url: 'https://www.spnp.gov.tw/ch/florafauna/mammals/539', quote: '在高海拔以玉山箭竹、高山芒及紅毛杜鵑為主食' } },
    ],
  },
  {
    group: '鳥類往高處移',
    facts: [
      { text: '和 1925～1933 年比較，相同的 49 種鳥類中有 32 種分布海拔上升，平均上升約 408 公尺。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1748', quote: '相同的49種鳥類中，海拔上升的有32種(65.3%)' } },
      { text: '七、八十年間雪山鳥類分布每年平均上升約 5 公尺，近二十年升幅更大。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1748', quote: '雪山地區的鳥類每年平均上升約5公尺，近廿年每年平均升幅更大' } },
    ],
  },
  {
    group: '常見的高山鳥',
    facts: [
      { text: '金翼白眉與酒紅朱雀是雪山常見的鳥類。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1748', quote: '雪山常見的鳥類(左為金翼白眉，右為酒紅朱雀雌鳥)' } },
      { text: '酒紅朱雀、金翼白眉、栗背林鴝等鳥常在 369 山莊的廚餘堆覓食。', source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1711', quote: '有一群鳥群，酒紅朱雀、金翼白眉、栗背林鴝、褐頭花翼、鷦鷯、白眉林鴝、台灣叢樹鶯等' } },
    ],
  },
  {
    group: '雪霸自然保護區的紀錄',
    facts: [
      { text: '雪霸自然保護區記錄哺乳類 17 科 30 種、鳥類約 60 種，代表物種包括臺灣黑熊、長鬃山羊、岩鷚等。', source: { url: 'https://www.forest.gov.tw/0008037', quote: '哺乳類共17科30種，鳥類約60種，主要之組成代表有臺灣黑熊、長鬃山羊、華南鼬鼠、岩鷚、星鴉等', note: '林業保育署 雪霸自然保護區（民國 115 年 4 月 13 日公告廢止）' } },
    ],
  },
]

/* 高山地質與水（使用者 2026/12/17：保育與研究內容太少，改做這兩個主題；雪霸處地質資源、水文與氣象、傳統地名頁原文） */
export const GEOLOGY: readonly FactGroup[] = [
  {
    topic: '岩層與年代',
    facts: [
      { text: "雪山山脈的岩層多為始新世晚期至漸新世，約4,000萬到2,300萬年前。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/167', quote: "始新世晚期至漸新世的地層（距今約四千萬年至二千三百萬年）" } },
      { text: "約500萬年前板塊碰撞造山，把這些岩層推擠抬升。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/167', quote: "在上新更新世（距今約五百萬年）的造山運動和板塊碰撞時期" } },
      { text: "園區岩石以變質砂岩、硬頁岩及板岩為主。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/367', quote: "公園區內的岩類主要以變質砂岩、硬頁岩及板岩為主" } },
      { text: "雪山地壘3,000公尺以上高山有51座，其中19座名列百岳。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/367', quote: "3,000公尺以上的高山就有51座，名列臺灣百岳者共有19座" } },
    ],
  },
  {
    topic: '雪霸箱型褶皺',
    facts: [
      { text: "雪霸箱型褶皺的形狀像注音符號「ㄇ」。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/167', quote: "褶皺的形態很像中文注音符號的〝ㄇ〞" } },
      { text: "褶皺軸向南傾，傾角約16度。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/167', quote: "向南傾（plunge），其傾角約16度" } },
      { text: "褶皺的成因可比喻成推動客廳地毯時擠出的皺摺。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/167', quote: "就如同客廳地板上面的地毯" } },
      { text: "從雪山東峰可清楚看到品田山岩層急轉彎的盒狀褶皺。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/367', quote: "可清楚地看到品田山的岩層有急遽轉彎的盒狀褶皺" } },
    ],
  },
  {
    topic: '大霸尖山',
    facts: [
      { text: "大霸尖山頂是厚層變質砂岩，屬白冷層頂部青山段。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/163', quote: "山頂則以厚層變質砂岩為主，此層即白冷層頂部的青山段砂岩" } },
      { text: "大霸岩層近乎水平，因為剛好位在雪霸背斜的軸部。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/163', quote: "主要是因此岩層恰位於雪霸背斜的軸部位置" } },
      { text: "節理加上結冰楔裂，長時間後形成大霸上窄下寬的疊狀山形。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/163', quote: "經過長時間後，遂形成上狹下寬的疊狀地形" } },
      { text: "大霸尖山高3,492公尺，舊誌稱「熬酒桶山」。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/367', quote: "臺灣舊誌稱為「熬酒桶山」" } },
    ],
  },
  {
    topic: '冰凍風化與碎石坡',
    facts: [
      { text: "雪山2號圈谷最低處約3,630公尺，是臺灣最高的高山圈谷。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/166', quote: "圈谷最低處海拔高度約3,630公尺，是台灣高度最高的高山圈谷" } },
      { text: "圈谷兩側布滿碎石，是冰緣區冰風化作用的產物。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/166', quote: "全都布滿了碎石，這是冰緣區冰風化作用的產物" } },
      { text: "翠池旁的碎石坡，是冰河離開後寒凍風化崩裂而成。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: "碎石坡是冰河離開雪山後寒凍風化作用所崩裂的碎石堆" } },
      { text: "主峰往翠池的碎石坡上發現過陽隧足化石。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/conservation-column/1748', quote: "主峰往翠池碎石坡上的陽隧足化石" } },
      { text: "泰雅語稱雪山Hagay，意思是礫石，來自山體崩落的碎石。", source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/573', quote: "Hagay族語解為「礫石」" } },
    ],
  },
]

export const WATER: readonly FactGroup[] = [
  {
    topic: '翠池',
    facts: [
      { text: "翠池海拔3,520公尺，是臺灣海拔最高的高山湖泊。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: "海拔3,520公尺，是台灣海拔最高的高山湖泊" } },
      { text: "雪霸處另一頁寫翠池標高 3,530 公尺，兩頁差 10 公尺。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/368', quote: "全島最高水池——翠池(標高3,530公尺)" } },
      { text: "翠池是冰斗湖，最早由學者鹿野忠雄於1934年判定。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: "第一個發現翠池是冰斗湖的學者是鹿野忠雄" } },
      { text: "翠池很小，長寬都不到30公尺。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: "翠池長寬不到30公尺" } },
      { text: "中臺灣大河大安溪的源頭就在翠池。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: "中台灣的大河－大安溪源頭正在這裏" } },
      { text: "翠池周圍是臺灣最大的玉山圓柏喬木純林。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/geological-resources/165', quote: "翠池周圍是台灣最大的玉山圓柏喬木純林" } },
    ],
  },
  {
    topic: '其他水池與登山水源',
    facts: [
      { text: "園區還有下翠池、志佳陽大山東南坡的瓢簞池（乳羊池）、武陵四秀的新達池等。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/368', quote: "位於志佳陽大山東南坡的瓢簞池(又名乳羊池)" } },
      { text: "翠池、新達池、瓢簞池是高山縱走時重要的水源。", source: { url: 'https://www.spnp.gov.tw/ch/startplan/research-reports/538', quote: "被當作高山縱走或登山健行的重要水源，例如：翠池、新達池、瓢簞池等" } },
      { text: "調查的高山水域中，只有翠池終年有水，其他都會完全乾枯。", source: { url: 'https://www.spnp.gov.tw/ch/startplan/research-reports/538', quote: "除翠池終年有水外，其他都是會完全乾枯的" } },
      { text: "泰雅語新達池＝bsilung Sqsya，意思是水潭、水源處。", source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/679', quote: "bsilung水潭及集水的地方、Sqsya水源處" } },
      { text: "弓水池泰雅語ulay，意思是地下湧泉水。", source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/685', quote: "ulay地下湧泉水之意" } },
      { text: "雪山溪北側的水源來自大霸尖山底下。", source: { url: 'https://www.spnp.gov.tw/ch/florafauna/traditional-place-names/657', quote: "雪溪北側水源於大霸尖山底" } },
    ],
  },
  {
    topic: '四大流域與雨量',
    facts: [
      { text: "山脈把河流分成四個流域：淡水河、大甲溪、大安溪，以及西北隅的頭前溪上游。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/368', quote: "東北方為淡水河本源的集水區，東南側為大甲溪流域，西部為大安溪流域" } },
      { text: "大安溪流域幾乎占了雪霸園區一半面積。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/368', quote: "大安溪流域幾乎佔了雪霸園區一半的面積" } },
      { text: "園區年雨量約1,500到3,000毫米。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/368', quote: "年雨量平均約為1,500毫米到3,000毫米不等" } },
      { text: "高山地區即使最熱的七月，也記錄過零下3.2℃。", source: { url: 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/368', quote: "在最熱的七月亦有零下3.2℃的記錄" } },
    ],
  },
]
