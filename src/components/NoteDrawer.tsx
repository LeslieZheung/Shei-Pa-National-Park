import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { EASE } from '../motion'

type Props = { open: boolean; onClose: () => void; kicker: string; title: string; children: ReactNode }

/**
 * 側邊生態觀察筆記抽屜：右側滑出 0.8 秒；Esc、點背景、右上角 × 關閉。
 * 打開時焦點移到關閉鈕、Tab 留在抽屜裡；關掉後焦點回到打開它的按鈕。
 */
export function NoteDrawer({ open, onClose, kicker, title, children }: Props) {
  const titleId = useId()
  const panel = useRef<HTMLElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const back = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !panel.current) return
      const items = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      back?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-ink/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            onClick={onClose}
          />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 right-0 flex w-full max-w-[34rem] flex-col border-l border-hair bg-base"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <header className="flex items-start justify-between gap-6 border-b border-hair px-6 py-6 sm:px-9">
              <div>
                <p className="kicker text-primary">{kicker}</p>
                <h2 id={titleId} className="mt-3 text-2xl">
                  {title}
                </h2>
              </div>
              <button
                ref={closeBtn}
                type="button"
                onClick={onClose}
                aria-label="關閉生態觀察筆記"
                className="-mr-2 p-2 text-ink-soft hover:text-ink"
              >
                <X strokeWidth={1.25} className="size-6" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-8 sm:px-9">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
