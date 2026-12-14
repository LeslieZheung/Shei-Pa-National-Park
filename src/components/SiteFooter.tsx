import { ALL_PHOTOS } from '../data/photos'
import { FOREST_WEATHER_URL } from '../data/forestWeather'

const link = 'underline decoration-white/30 underline-offset-2 hover:decoration-white'

/** 公開說明本站資料取自哪些公家機關、怎麼取得 */
const AGENCIES = [
  {
    name: '雪霸國家公園管理處',
    url: 'https://www.spnp.gov.tw/',
    use: '三個遊憩區的介紹、海拔、步道里程與時間、保育物種解說、山峰標高；鉤吻鮭、山椒魚、黑熊、無尾葉鼻蝠的照片。',
  },
  {
    name: '林業及自然保育署',
    url: 'https://www.forest.gov.tw/',
    use: '武陵、觀霧國家森林遊樂區的今日天氣（網頁開著時每小時重新讀取一次）。',
  },
  {
    name: '台灣山林悠遊網（林業及自然保育署）',
    url: 'https://recreation.forest.gov.tw/',
    use: '核對步道長度、海拔範圍、難度分級（雪霸國家公園步道系統分級結果）與所需時間；武陵、觀霧的風景照，以及藍腹鷴、臺灣檫樹的照片。',
  },
  {
    name: '內政部國家公園署 國家公園生態旅遊地圖',
    url: 'https://npgis.nps.gov.tw/',
    use: '步道海拔範圍。',
  },
  {
    name: '中央研究院 TaiCOL 臺灣物種名錄、TaiEOL 臺灣生命大百科、臺灣魚類資料庫',
    url: 'https://taicol.tw/',
    use: '學名、保育等級、物種辨識特徵。',
  },
]

export function SiteFooter() {
  return (
    <footer id="sources" aria-labelledby="sources-title" className="mt-16 bg-deep pt-16 pb-14 text-white lg:pt-20">
      <div className="mx-auto grid max-w-7xl gap-y-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-x-8 lg:px-10">
        <div className="lg:col-span-4">
          <p className="kicker text-white/80">Sources · Open government data</p>
          <h2 id="sources-title" className="mt-3 text-[1.75rem] leading-[1.45] text-white sm:text-[2.25rem]">
            資料來源說明
          </h2>
          <p className="mt-6 text-[14px] leading-[2] text-white/75">
            本站文字資料讀取自下列公家機關與學術單位的公開網頁，依原文改寫並逐項附上出處；即時天氣由瀏覽器直接向林業及自然保育署讀取，不經過其他伺服器。
          </p>
          <p className="mt-4 text-[14px] leading-[2] text-white/75">
            本站為非營利、非官方的生態導覽網頁，不具任何商業用途，與上述機關沒有隸屬關係。步道開放、交通管制與入園規定請以各機關最新公告為準。
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="border-t border-white/15">
            {AGENCIES.map((a) => (
              <li key={a.name} className="grid gap-1 border-b border-white/15 py-5 sm:grid-cols-[16rem_1fr] sm:gap-6">
                <a href={a.url} target="_blank" rel="noopener noreferrer" className={`text-[14px] text-white ${link}`}>
                  {a.name}
                </a>
                <p className="text-[13px] leading-[1.9] text-white/75">{a.use}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] break-all text-white/75">天氣資料網址：{FOREST_WEATHER_URL}</p>

          <h3 className="mt-12 text-lg text-white">照片來源</h3>
          <p className="mt-2 text-[13px] leading-[1.9] text-white/75">
            照片以林業及自然保育署（台灣山林悠遊網）與雪霸國家公園管理處網站上的照片為主，依兩機關的「政府網站資料開放宣告」註明出處後利用；兩機關網站上沒有合適照片的項目，取自 Wikimedia Commons，依各自的創用 CC 授權標示作者。本站僅縮小尺寸、重新壓縮並統一調色，未移除照片上的機關標示，版面上以裁切方式顯示。
          </p>
          <ul className="mt-5 grid gap-x-8 text-[12px] leading-relaxed text-white/75 sm:grid-cols-2">
            {ALL_PHOTOS.map((p) => (
              <li key={p.id} className="border-b border-white/15 py-2.5">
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
        </div>

        <p className="kicker text-[10px] lg:col-span-12">Shei-Pa · Wuling · Guanwu · Xuejian — 雪霸三境</p>
      </div>
    </footer>
  )
}
