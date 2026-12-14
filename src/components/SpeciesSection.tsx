import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { sourceLabel, type Park, type Species } from '../data/sheipaData'
import { habitatText } from '../data/derive'
import { EASE } from '../motion'
import { HotspotPhoto } from './HotspotPhoto'
import { NoteDrawer } from './NoteDrawer'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

const TW_STATUS: Record<string, string> = { 一級: '一級保育類（瀕臨絕種）', 二級: '二級保育類（珍貴稀有）', 三級: '三級保育類（其他應予保育）' }

function statusChips(s: Species) {
  const out: string[] = []
  if (s.status.taiwan) out.push(TW_STATUS[s.status.taiwan])
  if (s.status.iucn) out.push(`IUCN ${s.status.iucn}`)
  if (s.status.redListTw) out.push(`臺灣紅皮書 ${s.status.redListTw}`)
  return out
}

/** 保育物種（格狀色塊）：左 4 欄名錄縮圖＋生態摘要、右 8 欄照片與標註點；「生態觀察筆記」打開側邊抽屜 */
export function SpeciesSection({ park }: { park: Park }) {
  // 選到第幾種記著是哪一區的；換區就回到第一種（用推導，不在 effect 裡重設）
  const [pick, setPick] = useState({ park: park.id, index: 0 })
  const index = pick.park === park.id ? pick.index : 0
  const setIndex = (i: number) => setPick({ park: park.id, index: i })
  const [drawer, setDrawer] = useState(false)
  const sp = park.species[index] ?? park.species[0]

  return (
    <section id="species" aria-labelledby="species-title" className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionTitle id="species-title" kicker={`${park.en} · Protected species · 03`} title="保育物種">
          點選照片上的標註點看辨識特徵；完整的生態解說收在側邊的觀察筆記。
        </SectionTitle>

        <div className="mt-10 grid gap-3 lg:grid-cols-12 lg:gap-4">
          <div className="flex flex-col gap-3 lg:col-span-4">
            <ol className="flex flex-col gap-3">
              {park.species.map((s, i) => {
                const active = i === index
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIndex(i)}
                      className={`group flex w-full items-center gap-4 rounded-tile p-3 text-left ${
                        active ? 'bg-primary text-white' : 'border border-hair bg-surface text-ink hover:border-primary/40'
                      }`}
                    >
                      <span className="block w-24 shrink-0 overflow-hidden rounded-[4px]">
                        <Photo id={s.photo} zoomOnHover className="aspect-[4/3]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`figure block text-[11px] ${active ? 'text-white/70' : 'text-ink-soft'}`}>
                          {String(i + 1).padStart(2, '0')} · {s.kind}
                        </span>
                        <span className="mt-1 block font-serif text-lg font-semibold tracking-heading">{s.name}</span>
                        <span className={`block truncate font-figure text-[12px] italic ${active ? 'text-white/75' : 'text-ink-soft'}`}>{s.scientificName}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>

            {/* 生態摘要（深色色塊） */}
            <div className="flex flex-1 flex-col rounded-tile bg-deep p-6 text-white">
              <p className="kicker text-white/75">Ecology · {sp.kind}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={sp.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="mt-3 text-[14px] leading-[1.95] text-white/90"
                >
                  {sp.ecology}
                </motion.p>
              </AnimatePresence>
              <button type="button" onClick={() => setDrawer(true)} className="group mt-auto flex items-center gap-2 self-start pt-5 text-[14px] text-white">
                生態觀察筆記
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={sp.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="m-0 rounded-tile border border-hair bg-surface p-3"
              >
                <HotspotPhoto species={sp} />
                <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-2 pt-4 pb-1">
                  <ul className="flex flex-wrap gap-2" aria-label="保育等級">
                    {statusChips(sp).map((c) => (
                      <li key={c} className="rounded-full bg-primary/8 px-3 py-1 text-[12px] text-primary">
                        {c}
                      </li>
                    ))}
                  </ul>
                  <PhotoCredit id={sp.photo} />
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <NoteDrawer open={drawer} onClose={() => setDrawer(false)} kicker={`${park.en} · Field note · ${sp.kind}`} title={sp.name}>
        <SpeciesNote species={sp} />
      </NoteDrawer>
    </section>
  )
}

function SpeciesNote({ species: s }: { species: Species }) {
  return (
    <div>
      <HotspotPhoto species={s} eager />
      <PhotoCredit id={s.photo} className="mt-3" />

      <dl className="mt-8 grid grid-cols-[6.5rem_1fr] border-t border-hair text-[14px]">
        <dt className="border-b border-hair py-4 text-ink-soft">學名</dt>
        <dd className="border-b border-hair py-4 font-figure text-ink italic">
          {s.scientificName}
          {s.synonyms && <span className="mt-1 block text-[12px] text-ink-soft not-italic">同物異名：<i>{s.synonyms.join('、')}</i></span>}
        </dd>
        <dt className="border-b border-hair py-4 text-ink-soft">保育等級</dt>
        <dd className="border-b border-hair py-4 text-ink">
          {statusChips(s).join('｜') || '—'}
          {s.status.note && <span className="mt-1 block text-[12px] text-ink-soft">{s.status.note}</span>}
        </dd>
        <dt className="border-b border-hair py-4 text-ink-soft">棲息海拔</dt>
        <dd className="border-b border-hair py-4 text-ink">
          <span className="figure">{habitatText(s)}</span>
          {s.elevation?.note && <span className="mt-1 block text-[12px] text-ink-soft">{s.elevation.note}</span>}
        </dd>
      </dl>

      <h3 className="mt-10 text-lg">生態</h3>
      <p className="mt-3 text-[14px] leading-[2] text-ink-soft">{s.ecology}</p>

      <h3 className="mt-10 text-lg">辨識特徵</h3>
      <ol className="mt-3 space-y-4">
        {s.hotspots.map((h, i) => (
          <li key={h.id} className="flex gap-4 text-[14px] leading-[1.9]">
            <span className="figure pt-0.5 text-[11px] text-primary">{String(i + 1).padStart(2, '0')}</span>
            <span>
              <span className="text-ink">{h.part}：</span>
              <span className="text-ink-soft">{h.note}</span>
            </span>
          </li>
        ))}
      </ol>

      <h3 className="mt-10 text-lg">出處</h3>
      <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-soft">
        {[...s.sources, ...s.hotspots.map((h) => h.source)]
          .filter((src, i, all) => all.findIndex((o) => o.url === src.url) === i)
          .map((src) => (
            <li key={src.url} className="break-all">
              <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/20 underline-offset-2 hover:decoration-primary">
                {sourceLabel(src)}
              </a>
            </li>
          ))}
      </ul>
    </div>
  )
}
