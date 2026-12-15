import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { FORESTRY_THEMES, THEME_ORDER, treesOf, type Fact, type ForestryTheme, type Tree } from '../data/forestryData'
import { findSpecies, sourceLabel, type Park, type ParkId } from '../data/sheipaData'
import { EASE } from '../motion'
import { revealOnNarrow } from '../scrollTo'
import { HotspotPhoto } from './HotspotPhoto'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

const ORIGIN: Record<Tree['origin'], string> = { 特有種: '臺灣特有種', 原生: '臺灣原生（非特有）', 歸化: '歸化種' }

function statusChips(t: Tree) {
  const out = [ORIGIN[t.origin]]
  if (t.status.iucn) out.push(`IUCN ${t.status.iucn}`)
  if (t.status.redListTw) out.push(`臺灣紅皮書 ${t.status.redListTw}`)
  return out
}

type Props = { park: Park; onSpecies: (id: string) => void }

/**
 * 森林與林業記憶（獨立一區，深色色帶）：左邊這一區的樹種、右邊淺色卡片放照片與
 * 「在這一區哪裡看」「林業人文」「植物學特徵」。每一句都附官方出處。
 */
export function ForestrySection({ park, onSpecies }: Props) {
  const trees = treesOf(park.id)
  const [pick, setPick] = useState<{ park: ParkId; id: string | null }>({ park: park.id, id: null })
  const [filter, setFilter] = useState<{ park: ParkId; theme: ForestryTheme | 'all' }>({ park: park.id, theme: 'all' })
  if (!trees.length) return null

  const theme = filter.park === park.id ? filter.theme : 'all'
  const themes = THEME_ORDER.filter((k) => trees.some((t) => t.themes.includes(k)))
  const shown = trees.filter((t) => theme === 'all' || t.themes.includes(theme))
  const pickedId = pick.park === park.id ? pick.id : null
  const tree = shown.find((t) => t.id === pickedId) ?? shown[0] ?? trees[0]
  // 紅檜、臺灣二葉松跟代表物種共用照片：標註點也沿用物種卡的
  const spots = tree.hotspots.length || !tree.speciesId ? tree.hotspots : (findSpecies(tree.speciesId)?.species.hotspots ?? [])

  return (
    <section id="forestry" aria-labelledby="forestry-title" className="bg-deep py-16 text-white lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionTitle onDark id="forestry-title" kicker={`${park.en} · Forestry · ${String(trees.length).padStart(2, '0')}`} title="森林與林業記憶">
          巨木、造林地與伐木年代留下的痕跡，依主題篩選這一區看得到的樹種。每一句都附出處，依雪霸國家公園管理處、林業及自然保育署、林業試驗所與國立自然科學博物館。
        </SectionTitle>

        <div role="group" aria-label="依主題篩選" className="mt-10 flex flex-wrap gap-2">
          {(['all', ...themes] as const).map((k) => {
            const on = theme === k
            const count = k === 'all' ? trees.length : trees.filter((t) => t.themes.includes(k)).length
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter({ park: park.id, theme: k })}
                className={`rounded-full border px-4 py-1.5 text-[13px] transition-colors duration-300 ${
                  on ? 'border-white bg-white text-deep' : 'border-white/25 text-white/80 hover:border-white/60 hover:text-white'
                }`}
              >
                {k === 'all' ? '全部樹種' : FORESTRY_THEMES[k].label}
                <span className={`figure ml-1.5 text-[11px] ${on ? 'text-deep/60' : 'text-white/55'}`}>{count}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-12 lg:gap-4">
          <ol className="flex flex-col gap-2 self-start lg:col-span-4">
            {shown.map((t, i) => {
              const active = t.id === tree.id
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setPick({ park: park.id, id: t.id })
                      revealOnNarrow('forestry-detail')
                    }}
                    className={`group flex w-full items-center gap-3 rounded-tile border p-2.5 text-left transition-colors duration-300 ${
                      active ? 'border-white/60 bg-white/12' : 'border-white/12 hover:border-white/35'
                    }`}
                  >
                    <span className="block w-16 shrink-0 overflow-hidden rounded-[4px] sm:w-20">
                      <Photo id={t.photo} zoomOnHover className="aspect-[4/3]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="figure block text-[11px] text-white/60">
                        {String(i + 1).padStart(2, '0')} · {t.themes.map((k) => FORESTRY_THEMES[k].label).join('・')}
                      </span>
                      <span className="mt-0.5 block font-serif text-[16px] font-semibold tracking-heading">{t.name}</span>
                      <span className="block truncate font-figure text-[12px] text-white/65 italic">{t.scientificName}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <div id="forestry-detail" className="scroll-mt-32 lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={`${park.id}-${tree.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              aria-label={tree.name}
              className="grid gap-x-6 rounded-tile bg-base p-3 text-ink ring-1 ring-white/10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
            >
              {/* 桌機：照片在左（直幅照片不會兩側空一大片）、文字在右 */}
              <div className="lg:sticky lg:top-36 lg:self-start">
              <HotspotPhoto species={{ id: tree.id, photo: tree.photo, hotspots: spots }} />
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-2 pt-4">
                <ul className="flex flex-wrap gap-2" aria-label="特有性與保育評估">
                  {statusChips(tree).map((c) => (
                    <li key={c} className="rounded-full bg-primary/8 px-3 py-1 text-[12px] text-primary">
                      {c}
                    </li>
                  ))}
                </ul>
                <PhotoCredit id={tree.photo} />
              </div>
              </div>

              <div className="px-2 pt-6 pb-3 sm:px-4 lg:px-2 lg:pt-3">
                <p className="kicker text-primary">{tree.themes.map((k) => FORESTRY_THEMES[k].en).join(' · ')}</p>
                <h3 className="mt-2 text-2xl">
                  {tree.name}
                  {tree.aka && <span className="ml-3 align-middle text-[13px] font-normal tracking-normal text-ink-soft">又名 {tree.aka.join('、')}</span>}
                </h3>
                <p className="mt-1 font-figure text-[13px] text-ink-soft italic">
                  {tree.scientificName}
                  {tree.synonyms && <span className="not-italic">（同物異名 <i>{tree.synonyms.join('、')}</i>）</span>}
                </p>

                <dl className="mt-6 grid grid-cols-[5.5rem_1fr] border-t border-hair text-[14px]">
                  {tree.where[park.id] && (
                    <>
                      <dt className="border-b border-hair py-3.5 text-ink-soft">在{park.name}</dt>
                      <dd className="border-b border-hair py-3.5">
                        <FactLine fact={tree.where[park.id]!} />
                      </dd>
                    </>
                  )}
                  {tree.elevation && (
                    <>
                      <dt className="border-b border-hair py-3.5 text-ink-soft">分布海拔</dt>
                      <dd className="border-b border-hair py-3.5">
                        <FactLine fact={tree.elevation} />
                      </dd>
                    </>
                  )}
                </dl>

                <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-hair lg:grid-cols-1 lg:gap-7 lg:divide-x-0">
                  <FactColumn kicker="History" title="林業人文" facts={tree.history} className="md:pr-8 lg:pr-0" />
                  <FactColumn kicker="Botany" title="植物學特徵" facts={tree.botany} className="md:pl-8 lg:border-t lg:border-hair lg:pt-7 lg:pl-0" />
                </div>

                {tree.speciesId && park.species.some((s) => s.id === tree.speciesId) && (
                  <button type="button" onClick={() => onSpecies(tree.speciesId!)} className="group mt-8 flex items-center gap-2 text-[14px] text-primary">
                    在代表物種看{tree.name}的辨識特徵
                    <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
                  </button>
                )}

                {tree.sources.length > 0 && (
                  <p className="mt-6 text-[11px] text-ink-soft">
                    特有性與保育評估：
                    {tree.sources.map((s) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/20 underline-offset-2 hover:decoration-primary">
                        {sourceLabel(s)}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

function FactColumn({ kicker, title, facts, className = '' }: { kicker: string; title: string; facts: Fact[]; className?: string }) {
  return (
    <div className={className}>
      <p className="kicker text-[10px] text-ink-soft">{kicker}</p>
      <h4 className="mt-1.5 font-serif text-lg">{title}</h4>
      {facts.length ? (
        <ul className="mt-3 space-y-4">
          {facts.map((fact) => (
            <li key={fact.text} className="text-[14px] leading-[1.9]">
              <FactLine fact={fact} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[13px] leading-[1.9] text-ink-soft">官方資料目前查無這一部分的內容，暫不列出。</p>
      )}
    </div>
  )
}

/** 一句事實＋小字出處（滑過出處看官方原文） */
function FactLine({ fact }: { fact: Fact }) {
  return (
    <>
      <span className="text-ink">{fact.text}</span>
      <a
        href={fact.source.url}
        target="_blank"
        rel="noopener noreferrer"
        title={`原文：「${fact.source.quote}」`}
        className="mt-0.5 block text-[11px] text-ink-soft underline decoration-ink/20 underline-offset-2 hover:decoration-primary"
      >
        出處：{sourceLabel(fact.source)}
      </a>
    </>
  )
}
