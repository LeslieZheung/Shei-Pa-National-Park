import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import type { Lens } from '../lens'
import { EASE } from '../motion'

/** 頁首右側的日夜切換：一顆極簡的太陽／月亮圖示鈕（使用者 2026/12/15：不要再壓在畫面左下角） */
export function LensSwitch({ lens, onChange }: { lens: Lens; onChange: (l: Lens) => void }) {
  const night = lens === 'night'
  const label = night ? '切換為日間光影' : '切換為暮色夜觀'
  return (
    <button
      type="button"
      onClick={() => onChange(night ? 'day' : 'night')}
      aria-label={label}
      title={label}
      className="relative grid size-9 shrink-0 place-items-center rounded-full border border-hair text-ink-soft transition-colors duration-500 hover:border-ink/30 hover:text-ink"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={lens}
          initial={{ opacity: 0, rotate: -30 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0, rotate: 30 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="grid place-items-center"
        >
          {night ? <Moon aria-hidden="true" strokeWidth={1.5} className="size-4" /> : <Sun aria-hidden="true" strokeWidth={1.5} className="size-4" />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
