import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EASE } from '../motion'

/** 一鍵回到頁首（使用者 2026/12/17：每個子頁面右下角都要有）：捲超過一個畫面高才出現 */
export function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          aria-label="回到頁首"
          title="回到頁首"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-4 bottom-4 z-40 flex size-11 sm:bottom-20 2xl:bottom-6 items-center justify-center rounded-full border border-hair bg-base text-ink shadow-[0_8px_24px_-10px_rgba(0,0,0,0.35)] transition-colors duration-300 hover:text-primary sm:right-6"
        >
          <ArrowUp aria-hidden="true" strokeWidth={1.5} className="size-5" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
