import { motion } from 'framer-motion'
import { NAV_ITEMS, type ViewId } from '../data/views'
import { PARK_TRANSITION } from '../motion'

type Props = { view: ViewId; onChange: (id: ViewId) => void }

/** 五個畫面切換：中文名＋英文微標籤；選中的下面一條細線（layoutId 平滑滑過去） */
export function ParkSwitcher({ view, onChange }: Props) {
  return (
    <div role="group" aria-label="切換畫面" className="-mx-1 flex w-full items-stretch sm:mx-0 sm:w-auto">
      {NAV_ITEMS.map((p) => {
        const active = p.id === view
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(p.id)}
            className={`relative flex flex-1 flex-col items-center px-1 pt-1 pb-2.5 whitespace-nowrap sm:flex-none sm:px-3.5 ${
              active ? 'text-white' : 'text-white/60 hover:text-white'
            }`}
          >
            <span className="kicker hidden text-[10px] leading-none sm:block">{p.en}</span>
            <span className="font-serif text-[15px] font-semibold tracking-heading sm:mt-1.5">{p.label}</span>
            {active && (
              <motion.span
                layoutId="park-underline"
                transition={PARK_TRANSITION}
                className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent sm:inset-x-3.5"
                aria-hidden="true"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
