import { ThemeSwitcher } from './components/ThemeSwitcher'
import { THEMES, useTheme } from './theme'

/** 色票：名稱＋對應的 CSS 變數，畫面上直接用變數上色，切換主題時一起變 */
const SWATCHES = [
  { label: '核心主色', cssVar: '--color-primary', use: '文字、按鈕、選取狀態' },
  { label: '輔助點綴', cssVar: '--color-accent', use: '線條、圓點、圖示（不當文字）' },
  { label: '網頁底色', cssVar: '--bg-base', use: '暖霧白，三境共用' },
  { label: '卡片底色', cssVar: '--bg-surface', use: '微透白＋霧面玻璃' },
] as const

function App() {
  const { theme, setTheme } = useTheme()
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0]

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div>
          <p className="font-serif text-lg font-semibold tracking-display text-ink">雪霸國家公園</p>
          <p className="text-xs font-medium tracking-[0.2em] text-ink-soft uppercase">Shei-Pa National Park</p>
        </div>
        <ThemeSwitcher value={theme} onChange={setTheme} />
      </header>

      <main className="flex-1 space-y-12 pb-16">
        {/* 主視覺：目前的遊憩區 */}
        <section className="glass rounded-card px-6 py-12 sm:px-12 sm:py-16">
          <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-primary uppercase">
            <span aria-hidden="true" className="h-px w-10 bg-accent" />
            {current.en} Recreation Area
          </p>
          <h1 className="mt-4 text-4xl text-primary sm:text-6xl">{current.name}遊憩區</h1>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-ink-soft" aria-label="意象關鍵字">
            {current.keywords.map((k) => (
              <li key={k} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {k}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-90"
            >
              主要按鈕
            </button>
            <button
              type="button"
              className="rounded-full border border-line bg-white/70 px-6 py-2.5 text-sm font-semibold text-primary transition-colors duration-150 hover:border-primary"
            >
              次要按鈕
            </button>
          </div>
        </section>

        {/* 色票 */}
        <section aria-labelledby="swatch-title">
          <h2 id="swatch-title" className="text-2xl">
            設計變數
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            主色 {current.primary}・輔色 {current.accent}
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {SWATCHES.map((s) => (
              <li key={s.cssVar} className="glass overflow-hidden rounded-card">
                <div className="h-16 border-b border-line" style={{ backgroundColor: `var(${s.cssVar})` }} />
                <div className="px-3 py-2.5">
                  <p className="text-sm font-medium text-ink">{s.label}</p>
                  <code className="text-xs text-ink-soft">{s.cssVar}</code>
                  <p className="mt-1 text-xs text-ink-soft">{s.use}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 字型 */}
        <section aria-labelledby="type-title" className="glass rounded-card p-6 sm:p-8">
          <h2 id="type-title" className="text-2xl">
            字型
          </h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div>
              <p className="text-xs tracking-widest text-ink-soft">Noto Serif TC 600／700・字距 0.12～0.15em</p>
              <p className="mt-2 font-serif text-3xl font-bold tracking-display text-ink">山嵐自雪山來</p>
            </div>
            <div>
              <p className="text-xs tracking-widest text-ink-soft">Noto Sans TC＋Plus Jakarta Sans・數據</p>
              <p className="figure mt-2 text-3xl font-semibold text-ink">
                海拔 2,130<span className="ml-1 text-lg text-ink-soft">m</span>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-6 text-xs text-ink-soft">
        雪霸三境設計系統・宣紙留白、自然呼吸
      </footer>
    </div>
  )
}

export default App
