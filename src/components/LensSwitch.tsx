import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import type { Lens } from '../lens'
import { EASE } from '../motion'

const OPTIONS: { id: Lens; label: string; Icon: typeof Sun }[] = [
  { id: 'day', label: '日間光影', Icon: Sun },
  { id: 'night', label: '暮色夜觀', Icon: Moon },
]

/** 左下角的日夜切換器：夜觀模式底色轉為深夜森林炭灰 */
export function LensSwitch({ lens, onChange }: { lens: Lens; onChange: (l: Lens) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="觀看模式"
      className="glass fixed bottom-4 left-4 z-40 flex gap-0.5 rounded-full p-1 text-[12px] sm:bottom-6 sm:left-6"
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const on = lens === id
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(id)}
            className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors duration-500 ${
              on ? 'text-white' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {on && (
              <motion.span
                layoutId="lens-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-deep"
                transition={{ duration: 0.5, ease: EASE }}
              />
            )}
            <Icon aria-hidden="true" strokeWidth={1.5} className="relative size-3.5" />
            <span className="relative sr-only sm:not-sr-only">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
