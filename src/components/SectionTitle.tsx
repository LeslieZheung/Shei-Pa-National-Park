import type { ReactNode } from 'react'

/** 標本式雙語標題：上方英文／數據微標籤，下方思源宋體中文主標 */
export function SectionTitle({ kicker, title, id, children, onDark = false }: { kicker: string; title: ReactNode; id?: string; children?: ReactNode; onDark?: boolean }) {
  return (
    <header className="max-w-2xl">
      <p className={`kicker ${onDark ? 'text-white/80' : 'text-primary'}`}>{kicker}</p>
      <h2 id={id} className={`mt-3 text-[1.75rem] leading-[1.45] sm:text-[2.25rem] ${onDark ? 'text-white' : ''}`}>
        {title}
      </h2>
      {children && <div className={`mt-4 text-[15px] leading-[1.95] ${onDark ? 'text-white/85' : 'text-ink-soft'}`}>{children}</div>}
    </header>
  )
}
