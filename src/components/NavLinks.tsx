import { ArrowUpRight, Navigation } from 'lucide-react'
import { mapsDirUrl, NAV, ROAD_STATUS_URL } from '../data/navigation'
import type { ViewId } from '../data/views'

/** Google 地圖導航按鈕＋「出發前看交通及步道開放狀況」（深色或淺色底都能用） */
export function NavLinks({ view, onDark = false }: { view: Exclude<ViewId, 'home'>; onDark?: boolean }) {
  const t = NAV[view]
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <a
        href={mapsDirUrl(t)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-colors duration-300 ${
          onDark ? 'bg-white text-ink hover:bg-white/85' : 'bg-primary text-white hover:bg-primary/85'
        }`}
      >
        <Navigation aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
        Google 地圖導航
        <span className="sr-only">：前往{t.place}（另開新視窗）</span>
      </a>
      <a
        href={ROAD_STATUS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-0.5 text-[11px] whitespace-nowrap underline underline-offset-2 ${
          onDark ? 'text-white/75 decoration-white/30 hover:text-white' : 'text-ink-soft decoration-ink/20 hover:text-ink'
        }`}
      >
        出發前看交通及步道開放狀況
        <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
        <span className="sr-only">（另開新視窗）</span>
      </a>
    </div>
  )
}
