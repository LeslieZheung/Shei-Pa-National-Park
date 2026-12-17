/* 汶水：雪霸國家公園管理處／汶水遊客中心（苗栗縣大湖鄉）
   規則同 sheipaData：每一個事實都要有官方出處＋原文摘句，查不到的留 null，不推算。
   2026/12/15 查證：使用者貼的範本裡「海拔 250m」「均溫 16～26°C」「800m 環線」與三個 CORE-LAB 研究計畫，
   雪霸處、林業署網站都查不到，沒有放進來；研究改用雪霸處公布的真實計畫。
   2026/12/17 獨立審查：汶水遊客中心頁其實有寫「標高約241公尺」（12/15 漏看），改成顯示 241 公尺。 */
import { findSpecies, type Source, type ThemeTokens } from './sheipaData.ts'
import { VIEW_TOKENS } from './views.ts'

export type Fact = { text: string; source: Source & { quote: string } }

const NEWS_DYE = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/2768'
const NEWS_POND = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3733'
const ABOUT = 'https://www.spnp.gov.tw/ch/titlelist/about-shei-pa/135'
const VISITOR = 'https://www.spnp.gov.tw/ch/mountaininfo/wenshui-visitor-center'
const NEWS_ACCESS = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/2842'
const EVENT_ACCESS = 'https://www.spnp.gov.tw/ch/titlelist/events-calendar/1603'
const NEWS_BEAR = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3834'
const NEWS_HYNOBIUS = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/2851'
const NEWS_GARDEN = 'https://www.spnp.gov.tw/ch/specialreport/latest-news/3689'
const SALMON_HABITAT = 'https://www.spnp.gov.tw/ch/titlelist/habitat-ecology/127'

export type Wenshui = {
  name: string
  short: string
  place: string
  /** 汶水遊客中心的標高（官方原文；查不到才留 null，不拿地圖推算） */
  elevation: { value: number; source: Source & { quote: string } } | null
  tokens: ThemeTokens
  intro: Fact
  /** 汶水不在國家公園範圍內（官方原文） */
  outside: Fact
  facts: readonly { label: string; value: string; unit?: string; fact: Fact }[]
  /** 原生植物園區：照片＋從外來植栽換成原生植物的經過（雪霸處新聞 3689） */
  garden: { photo: 'wenshui-lake'; lead: Fact; steps: readonly { when: string; title: string; fact: Fact }[] }
}

export const WENSHUI: Wenshui = {
  name: '雪霸國家公園管理處',
  short: '汶水',
  place: '苗栗縣大湖鄉・汶水遊客中心',
  elevation: { value: 241, source: { url: VISITOR, quote: '汶水遊客中心標高約241公尺' } },
  tokens: VIEW_TOKENS.wenshui,
  intro: {
    text: '管理處設在苗栗縣大湖鄉的汶水；汶水園區有寬闊的開放式草坪，還有生態景觀湖等自然生態區。',
    source: { url: NEWS_DYE, quote: '區域內有寬闊的開放式草坪，還有生態景觀湖等自然生態區' },
  },
  outside: {
    text: '汶水還不在國家公園範圍內，但遊客中心有完整的國家公園資訊，適合當認識雪霸的起點。',
    source: { url: VISITOR, quote: '雖然這裡尚不位在國家公園範圍內，但汶水遊客中心擁有完整的國家公園資訊' },
  },
  facts: [
    {
      label: '園區面積',
      value: '約 9',
      unit: '公頃',
      fact: {
        text: '汶水園區約 9 公頃，有遊客中心、生態池、步道、休憩平台等設施（另一則新聞寫 10 公頃）。',
        source: { url: NEWS_ACCESS, quote: '汶水園區約9公頃植被密布生態豐富，除了設有遊客中心外，還有生態池、步道、休憩平台' },
      },
    },
    {
      label: '園區植物',
      value: '300',
      unit: '種',
      fact: {
        text: '2024 年中興大學邱清安教授普查：園區植物 100 科 300 種，其中臺灣原生種 180 種。',
        source: { url: NEWS_DYE, quote: '園區內有100科300種，屬於臺灣原生種的植物有180種' },
      },
    },
    {
      label: '無障礙步道',
      value: '960',
      unit: '公尺',
      fact: {
        text: '一條 960 公尺的無障礙步道串連園區各景點。',
        source: { url: EVENT_ACCESS, quote: '汶水園區內設有一條960公尺的無障礙步道，完整銜接園區各景點' },
      },
    },
  ],
  garden: {
    photo: 'wenshui-lake',
    lead: {
      text: '雪霸處計畫把汶水園區打造成「原生植物園區」，讓生態教育直接延伸到戶外教室，給學校教學與遊客認識原生植物。',
      source: { url: NEWS_GARDEN, quote: '雪霸處計畫將汶水園區打造為「原生植物園區」' },
    },
    steps: [
      {
        when: '民國 89 年',
        title: '管理處搬到汶水',
        fact: { text: '雪霸處從民國 89 年搬到苗栗汶水園區，到現在已經超過 25 年。', source: { url: NEWS_GARDEN, quote: '自民國89年雪霸處搬遷至苗栗汶水園區已逾25載' } },
      },
      {
        when: '早期到近年',
        title: '外來植栽與褐根病',
        fact: {
          text: '早期為了景觀多種外來的歸化植物，近年受到褐根病侵襲，出現枯死的危機。',
          source: { url: NEWS_GARDEN, quote: '早期因環境景觀需求多採用外來歸化種植栽，近年因褐根病侵襲引發枯死危機' },
        },
      },
      {
        when: '111 年起',
        title: '適地適木的生態修復',
        fact: {
          text: '委託中興大學森林系邱清安教授規劃，照「適地適木」的原則，逐步移除生病的植株，改種適合臺灣中北部的原生植物。',
          source: { url: NEWS_GARDEN, quote: '逐步汰除罹病植株，改植臺灣中北部合適的原生植物' },
        },
      },
      {
        when: '現在',
        title: '近 200 種原生植物',
        fact: { text: '園區目前已經有將近 200 種原生植物。', source: { url: NEWS_GARDEN, quote: '截至目前，園區已有近200種原生植物' } },
      },
    ],
  },

}

/** 國家公園範圍的海拔（首頁用）：大安溪河谷 760 公尺到雪山主峰 3,886 公尺 */
export const PARK_SPAN: Fact & { min: number; max: number } = {
  min: 760,
  max: 3886,
  text: '大安溪河谷海拔 760 公尺到雪山主峰 3,886 公尺，高差三千多公尺。',
  source: { url: ABOUT, quote: '大安溪河谷海拔760公尺到3,886公尺的雪山主峰，高差達三千多公尺' },
}

/** 研究：雪霸處公布的真實研究與監測（一個數字一個出處） */
export type Research = {
  id: string
  /** 研究在哪裡做；park＝整個國家公園（不是某一個遊憩區） */
  where: 'wenshui' | 'wuling' | 'xuejian' | 'guanwu' | 'park'
  title: string
  by: string
  period: string
  metrics: readonly { label: string; value: string; fact: Fact }[]
  summary: Fact
  /** 點了跳到那一區的哪個物種（沒有＝只切到那一區） */
  speciesId: string | null
}

export const WHERE_NAME: Readonly<Record<Research['where'], string>> = { wenshui: '汶水', wuling: '武陵', xuejian: '雪見', guanwu: '觀霧', park: '全園區' }

/** 研究卡片下面那顆按鈕：有物種＝看那個物種的筆記；在某一區＝前往那一區；全園區又沒有物種＝不放 */
export function researchJump(r: Research): { label: string; species: string } | { label: string; view: Exclude<Research['where'], 'park'> } | null {
  if (r.speciesId) {
    const hit = findSpecies(r.speciesId)
    return { label: `看${hit ? hit.species.name : '這個物種'}`, species: r.speciesId }
  }
  if (r.where === 'park') return null
  return { label: `前往${WHERE_NAME[r.where]}`, view: r.where }
}

export const RESEARCH: readonly Research[] = [
  {
    id: 'wenshui-pond',
    where: 'wenshui',
    title: '汶水生態池外來魚移除與棲地復育',
    by: '雪霸處委託國立嘉義大學邱郁文教授團隊',
    period: '113～114 年',
    metrics: [
      { label: '水生動物', value: '7 科 16 種', fact: { text: '生態池水生動物共 7 科 16 種。', source: { url: NEWS_POND, quote: '池內水生動物共計 7 科 16 種' } } },
      { label: '外來種魚類', value: '逾 55%', fact: { text: '外來種魚類數量超過總數的 55%。', source: { url: NEWS_POND, quote: '外來種魚類數量已逾總數之 55%' } } },
      {
        label: '已移除',
        value: '835 尾以上',
        fact: { text: '六次大規模移除，共清除 835 尾以上、總重超過 100 公斤。', source: { url: NEWS_POND, quote: '共計清除 5 科 7 種、總數逾 835 尾，且總重量超過 100 公斤' } },
      },
    ],
    summary: {
      text: '生態池引穿窿圳的水，大口黑鱸、吳郭魚、豹紋翼甲鯰等外來魚排擠原生魚；研究團隊用多種漁法分次移除，也邀公民科學家一起參與。',
      source: { url: NEWS_POND, quote: '雪霸處於 113 至 114 年委託國立嘉義大學邱郁文教授研究團隊進行生態普查' },
    },
    speciesId: null,
  },
  {
    id: 'wuling-salmon',
    where: 'wuling',
    title: '七家灣溪的水溫與臺灣鮭魚棲地',
    by: '雪霸處',
    period: '棲地生態',
    metrics: [
      { label: '溪水水溫', value: '3～20℃', fact: { text: '七家灣溪水系水溫終年約 3～20℃。', source: { url: SALMON_HABITAT, quote: '水溫終年約在3~20℃' } } },
      { label: '主要棲息', value: '低於 17℃', fact: { text: '臺灣鮭魚主要棲息在水溫低於 17℃ 的河段。', source: { url: SALMON_HABITAT, quote: '臺灣鮭魚主要棲息在水溫低於17℃的河段' } } },
    ],
    summary: {
      text: '七家灣溪水系溪水冷冽清澈；臺灣鮭魚（櫻花鉤吻鮭）主要待在水溫低於 17℃ 的河段，所以水溫是牠能不能活下去的關鍵。',
      source: { url: SALMON_HABITAT, quote: '七家灣溪水系其溪水冷洌而清澈' },
    },
    speciesId: 'formosan-landlocked-salmon',
  },
  {
    id: 'park-bear',
    where: 'park',
    title: '紅外線自動相機與臺灣黑熊',
    by: '雪霸處保育研究科',
    period: '長期監測',
    metrics: [
      { label: '監測方式', value: '紅外線自動相機', fact: { text: '雪霸國家公園多年來用紅外線自動相機監測。', source: { url: NEWS_BEAR, quote: '雪霸國家公園多年來進行園區紅外線自動相機監測' } } },
      { label: '有紀錄的地區', value: '武陵・觀霧・雪見', fact: { text: '武陵、觀霧、雪見都有臺灣黑熊活動紀錄。', source: { url: NEWS_BEAR, quote: '武陵、觀霧及雪見等地區均有臺灣黑熊活動紀錄' } } },
    ],
    summary: {
      text: '近年臺灣黑熊目擊紀錄增加、活動範圍擴大；雪霸處用自動相機監測，並宣導登山的友善山林守則。',
      source: { url: NEWS_BEAR, quote: '近年臺灣黑熊野外目擊紀錄逐漸增加，活動範圍亦有擴大趨勢' },
    },
    speciesId: 'formosan-black-bear',
  },
  {
    id: 'park-hynobius',
    where: 'park',
    title: '山椒魚的族群調查與跨域研究',
    by: '雪霸處與玉山、太魯閣管理處',
    period: '109 年起',
    metrics: [
      { label: '臺灣的山椒魚', value: '5 種', fact: { text: '臺灣有 5 種山椒魚。', source: { url: NEWS_HYNOBIUS, quote: '在臺灣有5種山椒魚' } } },
      { label: '跨域研究', value: '109 年起', fact: { text: '109 年起聯合玉管處、太管處辦理山椒魚跨域研究。', source: { url: NEWS_HYNOBIUS, quote: '於109年起聯合玉山國家公園管理處（玉管處）及太魯閣國家公園管理處（太管處）辦理山椒魚跨域研究' } } },
    ],
    summary: {
      text: '山椒魚分布在中高海拔、低溫清澈的溪流，對棲地條件非常敏感；雪霸處長期調查山椒魚的族群與棲地。',
      source: { url: NEWS_HYNOBIUS, quote: '雪管處長期進行山椒魚的族群與棲地生態調查' },
    },
    speciesId: 'guanwu-salamander',
  },
]
