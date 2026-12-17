import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { sourceLabel, type Park } from '../data/sheipaData'
import { EASE } from '../motion'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

/**
 * 風景：每一區一張代表性的風景或溪谷照片（左 8 欄）＋官方原文改寫的說明（右 4 欄）。
 * 2026/12/17 使用者：拿掉「關鍵字」標題與主色、點綴色的對照，雪見補上照片、不用有浮水印的照片。
 */
export function LandscapeSection({ park }: { park: Park }) {
  const l = park.landscape
  return (
    <section aria-labelledby="landscape-title" className="pt-4 pb-0">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:px-6 lg:grid-cols-12 lg:gap-4 lg:px-10">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={l.photo} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
              <div className="group">
                <Photo id={l.photo} zoomOnHover className="aspect-[4/3] rounded-tile lg:aspect-[16/10]" />
              </div>
              <PhotoCredit id={l.photo} className="mt-3" />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-col justify-center rounded-tile bg-primary p-7 text-white sm:p-9 lg:col-span-4">
          <SectionTitle id="landscape-title" onDark kicker={`${park.en} · Landscape`} title={l.title} />
          <p className="mt-5 text-[15px] leading-[1.95] text-white/90">{l.text}</p>
          <a
            href={l.source.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`原文：「${l.source.quote}」`}
            className="mt-5 inline-flex items-center gap-0.5 self-start border-t border-white/15 pt-4 text-[12px] text-white/70 underline decoration-white/30 underline-offset-2 hover:text-white"
          >
            {sourceLabel(l.source)}
            <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
            <span className="sr-only">（另開新視窗）</span>
          </a>
        </div>
      </div>
    </section>
  )
}
