import { AnimatePresence, motion } from 'framer-motion'
import { PHOTOS } from '../data/photos'
import type { Park } from '../data/sheipaData'
import { EASE } from '../motion'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

/** 風景：「7 欄照片＋1 欄空白＋4 欄文字」（跟主視覺左右相反）；沒有第二張照片的園區（雪見）只留文字 */
export function LandscapeSection({ park }: { park: Park }) {
  const second = park.photos.second
  return (
    <section aria-labelledby="landscape-title" className="pt-4 pb-0">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:px-6 lg:grid-cols-12 lg:gap-4 lg:px-10">
        {second && (
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={second} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                <div className="group">
                  <Photo id={second} zoomOnHover className="aspect-[4/3] rounded-tile lg:aspect-[16/10]" />
                </div>
                <PhotoCredit id={second} className="mt-3" />
              </motion.div>
            </AnimatePresence>
          </div>
        )}
        <div className={`flex flex-col justify-center rounded-tile bg-primary p-7 text-white sm:p-9 ${second ? 'lg:col-span-4' : 'lg:col-span-12'}`}>
          <SectionTitle id="landscape-title" onDark kicker={`${park.en} · Landscape`} title={park.keywords.map((k, i) => (
              <span key={k} className="inline-block">
                {k}
                {i < park.keywords.length - 1 && '・'}
              </span>
            ))} />
          {second && <p className="mt-5 text-[14px] leading-[1.9] text-white/85">{PHOTOS[second].alt}。</p>}
          <dl className="mt-6 border-t border-white/15 text-[13px]">
            {[
              ['主色', park.colorNames.primary, 'bg-primary'],
              ['點綴', park.colorNames.accent, 'bg-accent'],
            ].map(([k, v, c]) => (
              <div key={k} className="flex items-center gap-4 border-b border-white/15 py-3">
                <span aria-hidden="true" className={`size-3 rounded-full border border-white/70 ${c}`} />
                <dt className="w-10 text-white/70">{k}</dt>
                <dd className="text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
