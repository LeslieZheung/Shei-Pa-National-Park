import { THEMES, type ThemeId } from '../theme'

type Props = {
  value: ThemeId
  onChange: (theme: ThemeId) => void
}

/** 三境切換：一組切換鈕（aria-pressed），鍵盤 Tab＋Enter／空白鍵可操作 */
export function ThemeSwitcher({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="切換遊憩區主題" className="glass inline-flex gap-1 rounded-full p-1">
      {THEMES.map((t) => {
        const active = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.id)}
            className={
              'rounded-full px-4 py-1.5 font-serif text-sm font-semibold tracking-heading ' +
              'transition-[background-color,color] duration-150 ' +
              (active ? 'bg-primary text-white' : 'text-ink-soft hover:bg-primary/8 hover:text-primary')
            }
          >
            {t.name}
          </button>
        )
      })}
    </div>
  )
}
