import { sourceLabel, type Source } from '../data/sheipaData'

/**
 * 出處合併成一行（使用者 2026/12/17：每一句底下都掛連結很怪，要乾淨）：
 * 同一個機關的頁面只寫一次名稱，後面用小數字連到各頁；滑過數字看原文摘句。
 */
export function SourceList({ sources, onDark = false, className = '' }: { sources: readonly Source[]; onDark?: boolean; className?: string }) {
  const byLabel = new Map<string, Source[]>()
  const seen = new Set<string>()
  for (const s of sources) {
    if (seen.has(s.url)) continue
    seen.add(s.url)
    const k = sourceLabel(s)
    byLabel.set(k, [...(byLabel.get(k) ?? []), s])
  }
  if (!byLabel.size) return null
  const tone = onDark ? 'text-white/55' : 'text-ink-soft/80'
  return (
    <p className={`text-[11px] leading-[1.9] ${tone} ${className}`}>
      出處：
      {[...byLabel].map(([label, list], i) => (
        <span key={label}>
          {i > 0 && '、'}
          {label}
          {list.map((s, j) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              title={s.quote ? `原文：「${s.quote}」` : undefined}
              aria-label={`${label}第 ${j + 1} 頁（另開新視窗）`}
              className="ml-0.5 align-super text-[9px] underline decoration-current/30 underline-offset-2 hover:decoration-current"
            >
              {j + 1}
            </a>
          ))}
        </span>
      ))}
    </p>
  )
}
