import { ALL_PHOTOS } from '../data/photos'

const link = 'underline decoration-white/30 underline-offset-2 hover:decoration-white'
/** 展開列：前面一個會轉的小三角（原生 <details>，鍵盤、螢幕閱讀器都能用） */
const SUMMARY =
  "flex cursor-pointer list-none items-center gap-2 py-1 text-white/85 hover:text-white [&::-webkit-details-marker]:hidden before:inline-block before:text-[10px] before:transition-transform before:duration-300 before:content-['▸'] group-open:before:rotate-90"

/** 本站資料取自的公家機關（每項資料的原文出處另附在各自的筆記裡） */
const AGENCIES = [
  { name: '雪霸國家公園管理處', url: 'https://www.spnp.gov.tw/' },
  { name: '林業及自然保育署', url: 'https://www.forest.gov.tw/' },
  { name: '台灣山林悠遊網', url: 'https://recreation.forest.gov.tw/' },
  { name: '國家公園署', url: 'https://npgis.nps.gov.tw/' },
  { name: '中研院臺灣物種名錄', url: 'https://taicol.tw/' },
  { name: '林業試驗所', url: 'https://www.tfri.gov.tw/' },
  { name: '國立自然科學博物館', url: 'https://www.nmns.edu.tw/' },
]

export function SiteFooter() {
  return (
    <footer id="sources" aria-labelledby="sources-title" className="mt-16 bg-deep py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <h2 id="sources-title" className="text-lg text-white">
          資料來源
        </h2>
        {/* 使用者 2026/12/17：底部資料太多，平常收起來、點了才展開 */}
        <p className="mt-3 max-w-3xl text-[13px] leading-[1.9] text-white/75">非官方網站，開放與入園規定以各機關公告為準。</p>

        <details className="group mt-5 text-[12px] text-white/75">
          <summary className={SUMMARY}>資料來源機關（{AGENCIES.length} 個）</summary>
          <p className="mt-3 max-w-3xl text-[13px] leading-[1.9]">本站文字、天氣與照片取自下列公部門公開資料，每一項的原文出處附在各段落、步道與物種筆記中。</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
            {AGENCIES.map((a) => (
              <li key={a.name}>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className={`text-white ${link}`}>
                  {a.name}
                </a>
              </li>
            ))}
          </ul>
        </details>

        <details className="group mt-3 text-[12px] text-white/75">
          <summary className={SUMMARY}>照片出處與授權（{ALL_PHOTOS.length} 張）</summary>
          <ul className="mt-3 grid gap-x-8 leading-relaxed sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PHOTOS.map((p) => (
              <li key={p.id} className="border-b border-white/15 py-2">
                <span className="text-white">{p.alt.split('，')[0]}</span>
                <br />
                {p.credit.by}・
                <a href={p.credit.licenseUrl} target="_blank" rel="noopener noreferrer" className={link}>
                  {p.credit.license}
                </a>
                ・
                <a href={p.credit.page} target="_blank" rel="noopener noreferrer" className={link}>
                  {p.credit.source === 'agency' ? '原始頁面' : '原始檔案'}
                </a>
              </li>
            ))}
          </ul>
        </details>

        <p className="kicker mt-8 text-[10px] text-white/60">Shei-Pa · Wenshui · Wuling · Xuejian · Guanwu · Alpine — 雪霸山林誌</p>
      </div>
    </footer>
  )
}
