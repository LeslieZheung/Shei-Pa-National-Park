import { ThemeSwitcher } from './components/ThemeSwitcher'
import { THEMES, useTheme } from './theme'

/** 色票：名稱＋對應的 CSS 變數，畫面上直接用變數上色，切換主題時一起變 */
const SWATCHES = [
  { label: '主色 accent', cssVar: '--sp-accent' },
  { label: '加深 accent-strong', cssVar: '--sp-accent-strong' },
  { label: '淡底 accent-soft', cssVar: '--sp-accent-soft' },
  { label: '淡底文字 accent-ink', cssVar: '--sp-accent-ink' },
  { label: '暖霧白 mist', cssVar: '--sp-mist' },
  { label: '紙面 paper', cssVar: '--sp-paper' },
  { label: '墨色 ink', cssVar: '--sp-ink' },
  { label: '線條 line', cssVar: '--sp-line' },
] as const

function App() {
  const { theme, setTheme } = useTheme()
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0]

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div>
          <p className="font-serif text-lg font-semibold tracking-widest text-ink">雪霸國家公園</p>
          <p className="text-xs font-medium tracking-[0.2em] text-ink-soft uppercase">Shei-Pa National Park</p>
        </div>
        <ThemeSwitcher value={theme} onChange={setTheme} />
      </header>

      <main className="flex-1 space-y-10 pb-16">
        {/* 主視覺：目前的境 */}
        <section className="theme-fade rounded-sp-lg bg-accent-soft px-6 py-12 sm:px-12 sm:py-16">
          <p className="theme-fade text-sm font-semibold tracking-[0.3em] text-accent">雪霸三境</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-6xl">
            <span className="theme-fade text-accent-ink">{current.name}</span>
            <span className="ml-3 align-middle text-xl font-normal text-ink-soft sm:text-2xl">{current.tone}</span>
          </h1>
          <p className="mt-4 max-w-prose text-ink-soft">{current.note}。</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              className="theme-fade rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-sp hover:bg-accent-strong"
            >
              主要按鈕
            </button>
            <button
              type="button"
              className="theme-fade rounded-full border border-line bg-paper px-6 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              次要按鈕
            </button>
          </div>
        </section>

        {/* 色票 */}
        <section aria-labelledby="swatch-title">
          <h2 id="swatch-title" className="text-2xl font-semibold">
            色彩 Tokens
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {SWATCHES.map((s) => (
              <li key={s.cssVar} className="overflow-hidden rounded-sp border border-line bg-paper shadow-sp">
                <div className="theme-fade h-16 border-b border-line" style={{ backgroundColor: `var(${s.cssVar})` }} />
                <div className="px-3 py-2">
                  <p className="text-sm font-medium text-ink">{s.label}</p>
                  <code className="text-xs text-ink-soft">{s.cssVar}</code>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 字型 */}
        <section aria-labelledby="type-title" className="rounded-sp border border-line bg-paper p-6 shadow-sp sm:p-8">
          <h2 id="type-title" className="text-2xl font-semibold">
            字型
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs tracking-widest text-ink-soft">Noto Serif TC・標題</p>
              <p className="mt-2 font-serif text-3xl font-semibold">山嵐自雪山來</p>
            </div>
            <div>
              <p className="text-xs tracking-widest text-ink-soft">Plus Jakarta Sans・內文、英數</p>
              <p className="mt-2 text-3xl font-semibold">Wuling 1,750 m</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-6 text-xs text-ink-soft">
        雪霸三境設計系統 · Vite + React + TypeScript + Tailwind CSS
      </footer>
    </div>
  )
}

export default App
