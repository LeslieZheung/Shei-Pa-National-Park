import { THEMES, type ThemeId } from '../theme'

type Props = {
  value: ThemeId
  onChange: (theme: ThemeId) => void
}

/** 三境切換：一組切換鈕（aria-pressed），鍵盤 Tab＋Enter／空白鍵可操作 */
export function ThemeSwitcher({ value, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="切換雪霸三境主題"
      className="theme-fade inline-flex gap-1 rounded-full border border-line bg-paper p-1 shadow-sp"
    >
      {THEMES.map((t) => {
        const active = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.id)}
            className={
              'theme-fade rounded-full px-4 py-1.5 font-serif text-sm tracking-wider ' +
              (active
                ? 'bg-accent text-white hover:bg-accent-strong'
                : 'text-ink-soft hover:bg-accent-soft hover:text-accent-ink')
            }
          >
            {t.name}
          </button>
        )
      })}
    </div>
  )
}
