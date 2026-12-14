import { motion } from 'framer-motion'
import { PARKS, type ParkId } from '../data/sheipaData'
import { PARK_TRANSITION } from '../motion'

type Props = { activePark: ParkId; onChange: (id: ParkId) => void }

/** 三區切換：中文名＋英文微標籤；選中的下面一條 1px 細線（layoutId 平滑滑過去） */
export function ParkSwitcher({ activePark, onChange }: Props) {
  return (
    <div role="group" aria-label="切換遊憩區" className="flex items-stretch sm:gap-3">
      {PARKS.map((p) => {
        const active = p.id === activePark
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(p.id)}
            className={`relative flex flex-col items-center px-2.5 pt-1 pb-2.5 sm:px-4 ${
              active ? 'text-white' : 'text-white/60 hover:text-white'
            }`}
          >
            <span className="kicker text-[10px] leading-none">{p.en}</span>
            <span className="mt-1.5 font-serif text-[15px] font-semibold tracking-heading">{p.name}</span>
            {active && (
              <motion.span
                layoutId="park-underline"
                transition={PARK_TRANSITION}
                className="absolute inset-x-2.5 bottom-0 h-0.5 rounded-full bg-accent sm:inset-x-4"
                aria-hidden="true"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
