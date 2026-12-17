import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowRightLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BIRD_LAYERS, GUANWU_FB_BIRDS, sourceLabel, type Species } from '../data/sheipaData'
import { findAnySpecies, type SpeciesArea } from '../data/speciesIndex'
import type { ViewId } from '../data/views'
import { habitatText } from '../data/derive'
import { SHOW_SPECIES } from '../events'
import { EASE } from '../motion'
import { revealOnNarrow } from '../scrollTo'
import { HotspotPhoto } from './HotspotPhoto'
import { NoteDrawer } from './NoteDrawer'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

const TW_STATUS: Record<string, string> = { 一級: '一級保育類（瀕臨絕種）', 二級: '二級保育類（珍貴稀有）', 三級: '三級保育類（其他應予保育）' }

/** 類群篩選的名稱與順序（只顯示這一區有的類群） */
const KIND_LABEL: Record<Species['kind'], string> = {
  魚類: '魚類',
  哺乳類: '哺乳類',
  鳥類: '鳥類',
  兩生類: '兩棲類',
  爬行類: '爬行類',
  昆蟲: '昆蟲類',
  植物: '代表植物',
  地衣: '地衣',
}
const KIND_ORDER = Object.keys(KIND_LABEL) as Species['kind'][]
/** 名錄超過這個數量就改成可捲動的清單，右邊的照片不會被推到很下面 */
const LIST_SCROLL_AT = 8

/** 只看鳥類、而且有鳥標了「哪一層」時，照觀霧官方粉專的三層分組；沒標的放最後 */
function groupList(shown: readonly Species[], kind: Species['kind'] | 'all') {
  if (kind !== '鳥類' || !shown.some((s) => s.layer)) return [{ label: null, items: shown }]
  return [
    ...BIRD_LAYERS.map((l) => ({ label: l as string | null, items: shown.filter((s) => s.layer === l) })),
    { label: '其他鳥類', items: shown.filter((s) => !s.layer) },
  ].filter((g) => g.items.length > 0)
}

function statusChips(s: Species) {
  const out: string[] = []
  if (s.status.taiwan) out.push(TW_STATUS[s.status.taiwan])
  if (s.endemic) out.push(`臺灣${s.endemic}`)
  if (s.status.iucn) out.push(`IUCN ${s.status.iucn}`)
  if (s.status.redListTw) out.push(`臺灣紅皮書 ${s.status.redListTw}`)
  return out
}

type AreaId = SpeciesArea['id']
type Props = { park: SpeciesArea; onPark: (id: ViewId) => void }


/** 代表物種：類群篩選＋名錄縮圖、照片與標註點、對照物種（可跳到另一區）；「生態觀察筆記」打開側邊抽屜 */
export function SpeciesSection({ park, onPark }: Props) {
  // 選到哪一種、篩哪一類都記著是哪一區的；換區就回到第一種、全部類群（用推導，不在 effect 裡重設）
  const [pick, setPick] = useState<{ park: AreaId; id: string | null }>({ park: park.id, id: null })
  const [filter, setFilter] = useState<{ park: AreaId; kind: Species['kind'] | 'all' }>({ park: park.id, kind: 'all' })
  const [drawer, setDrawer] = useState(false)

  const kind = filter.park === park.id ? filter.kind : 'all'
  const kinds = KIND_ORDER.filter((k) => park.species.some((s) => s.kind === k))
  const filtered = park.species.filter((s) => kind === 'all' || s.kind === kind)
  const groups = groupList(filtered, kind)
  const layered = groups.some((g) => g.label)
  // 名錄照畫面上的順序（分組後的順序）編號、預設選第一個
  const shown = groups.flatMap((g) => g.items)
  const pickedId = pick.park === park.id ? pick.id : null
  const sp = shown.find((s) => s.id === pickedId) ?? shown[0] ?? park.species[0]
  const pair = sp.pairedWith ? findAnySpecies(sp.pairedWith.id) : null

  const choose = (id: string) => {
    setPick({ park: park.id, id })
    revealOnNarrow('species-detail')
  }

  useEffect(() => {
    const onShow = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      if (!park.species.some((s) => s.id === id)) return
      setFilter({ park: park.id, kind: 'all' })
      setPick({ park: park.id, id })
      document.getElementById('species')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    window.addEventListener(SHOW_SPECIES, onShow)
    return () => window.removeEventListener(SHOW_SPECIES, onShow)
  }, [park])
  const jumpToPair = () => {
    if (!pair) return
    setFilter({ park: pair.park.id, kind: 'all' })
    setPick({ park: pair.park.id, id: pair.species.id })
    setDrawer(false)
    if (pair.park.id !== park.id) onPark(pair.park.id)
    document.getElementById('species')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="species" aria-labelledby="species-title" className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionTitle id="species-title" kicker={`${park.en} · Species · ${String(park.species.length).padStart(2, '0')}`} title="代表物種">
          依類群篩選；點選照片上的標註點看辨識特徵，完整解說收在側邊的觀察筆記。物種資料依雪霸國家公園管理處、林業及自然保育署與 TaiCOL。
        </SectionTitle>

        {/* 類群篩選 */}
        <div role="group" aria-label="依類群篩選" className="mt-10 flex flex-wrap gap-2">
          {(['all', ...kinds] as const).map((k) => {
            const on = kind === k
            const count = k === 'all' ? park.species.length : park.species.filter((s) => s.kind === k).length
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter({ park: park.id, kind: k })}
                className={`rounded-full border px-4 py-1.5 text-[13px] transition-colors duration-300 ${
                  on ? 'border-primary bg-primary text-white' : 'border-hair bg-surface text-ink-soft hover:border-primary/40 hover:text-ink'
                }`}
              >
                {k === 'all' ? '全部物種' : KIND_LABEL[k]}
                <span className={`figure ml-1.5 text-[11px] ${on ? 'text-white/70' : 'text-ink-soft/70'}`}>{count}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-12 lg:gap-4">
          <div className="flex flex-col gap-3 lg:col-span-4">
            {layered && (
              <p className="text-[12px] leading-relaxed text-ink-soft">
                分層依{' '}
                <a href={GUANWU_FB_BIRDS} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/20 underline-offset-2 hover:decoration-primary">
                  觀霧國家森林遊樂區官方粉專〈觀霧賞鳥〉
                </a>
              </p>
            )}
            <div
              className={shown.length > LIST_SCROLL_AT ? 'max-h-[30rem] overflow-y-auto overscroll-contain pr-1 lg:max-h-[38rem]' : undefined}
              tabIndex={shown.length > LIST_SCROLL_AT ? 0 : undefined}
              aria-label={shown.length > LIST_SCROLL_AT ? '物種名錄（可捲動）' : undefined}
            >
            {groups.map((g) => (
            <div key={g.label ?? 'all'} className={g.label ? 'mb-3 last:mb-0' : undefined}>
            {g.label && <p className="kicker mb-2 text-[11px] text-ink-soft">{g.label}<span className="figure ml-1.5 text-ink-soft/70">{g.items.length}</span></p>}
            <motion.ol layout className="flex flex-col gap-2">
              <AnimatePresence initial={false} mode="popLayout">
                {g.items.map((s) => {
                  const i = shown.indexOf(s)
                  const active = s.id === sp.id
                  return (
                    <motion.li
                      key={s.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => choose(s.id)}
                        className={`group flex w-full items-center gap-3 rounded-tile p-2.5 text-left ${
                          active ? 'bg-primary text-white' : 'border border-hair bg-surface text-ink hover:border-primary/40'
                        }`}
                      >
                        <span className="block w-16 shrink-0 overflow-hidden rounded-[4px] sm:w-20">
                          <Photo id={s.photo} zoomOnHover className="aspect-[4/3]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`figure block text-[11px] ${active ? 'text-white/70' : 'text-ink-soft'}`}>
                            {String(i + 1).padStart(2, '0')} · {KIND_LABEL[s.kind]}
                          </span>
                          <span className="mt-0.5 block font-serif text-[16px] font-semibold tracking-heading">{s.name}</span>
                          <span className={`block truncate font-figure text-[12px] italic ${active ? 'text-white/75' : 'text-ink-soft'}`}>{s.scientificName}</span>
                        </span>
                      </button>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </motion.ol>
            </div>
            ))}
            </div>

            {/* 生態摘要（深色色塊） */}
            <div className="flex flex-1 flex-col rounded-tile bg-deep p-6 text-white">
              <p className="kicker text-white/75">Ecology · {KIND_LABEL[sp.kind]}</p>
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

          <div id="species-detail" className="flex scroll-mt-32 flex-col gap-3 lg:col-span-8 lg:gap-4">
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
                  <ul className="flex flex-wrap gap-2" aria-label="保育等級與特有性">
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

            {pair && <PairTile from={sp} pair={pair} current={park.id} onJump={jumpToPair} />}
          </div>
        </div>
      </div>

      <NoteDrawer open={drawer} onClose={() => setDrawer(false)} kicker={`${park.en} · Field note · ${KIND_LABEL[sp.kind]}`} title={sp.name}>
        <SpeciesNote species={sp} />
      </NoteDrawer>
    </section>
  )
}

/** 對照物種：縮圖＋兩種的關係＋一鍵切過去（跨園區時連主題色一起換） */
function PairTile({ from, pair, current, onJump }: { from: Species; pair: { species: Species; park: SpeciesArea }; current: AreaId; onJump: () => void }) {
  const cross = pair.park.id !== current
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={from.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="flex flex-col gap-4 rounded-tile border border-hair bg-surface p-4 sm:flex-row sm:items-center"
      >
        <span className="block w-full shrink-0 overflow-hidden rounded-[4px] sm:w-32">
          <Photo id={pair.species.photo} className="aspect-[4/3]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="kicker flex items-center gap-1.5 text-[10px] text-ink-soft">
            <ArrowRightLeft aria-hidden="true" strokeWidth={1.5} className="size-3" />
            {cross ? `Cross-park pair · ${pair.park.en}` : 'Paired species'}
          </p>
          <p className="mt-1.5 font-serif text-lg font-semibold tracking-heading text-ink">
            {from.name} ↔ {pair.species.name}
            {cross && <span className="ml-2 align-middle text-[12px] font-normal tracking-normal text-ink-soft">{pair.park.name}</span>}
          </p>
          <p className="mt-1.5 text-[13px] leading-[1.85] text-ink-soft">{from.pairedWith?.note}</p>
        </div>
        <button type="button" onClick={onJump} className="group flex shrink-0 items-center gap-2 self-start text-[14px] text-primary sm:self-center">
          {cross ? `到${pair.park.name}看` : '看'}
          {pair.species.name}
          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
        </button>
      </motion.div>
    </AnimatePresence>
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
          {statusChips(s).join('｜') || '一般類'}
          {s.status.note && <span className="mt-1 block text-[12px] text-ink-soft">{s.status.note}</span>}
        </dd>
        <dt className="border-b border-hair py-4 text-ink-soft">棲息海拔</dt>
        <dd className="border-b border-hair py-4 text-ink">
          <span className="figure">{habitatText(s)}</span>
          {s.elevation?.note && <span className="mt-1 block text-[12px] text-ink-soft">{s.elevation.note}</span>}
        </dd>
        {s.layer && (
          <>
            <dt className="border-b border-hair py-4 text-ink-soft">觀察位置</dt>
            <dd className="border-b border-hair py-4 text-ink">
              {s.layer}
              <span className="mt-1 block text-[12px] text-ink-soft">觀霧國家森林遊樂區官方粉專〈觀霧賞鳥〉的分法</span>
            </dd>
          </>
        )}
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
