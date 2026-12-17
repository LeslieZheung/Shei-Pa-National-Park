import { motion } from 'framer-motion'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import type { AlpineFact } from '../data/alpineData'
import { useId, useState } from 'react'
import { BLOOM, GEOLOGY, PEAKS, SAFETY, SURVEYS, WATER, ZONES, type FactGroup, type Peak } from '../data/alpineMore'
import { sourceLabel, type Source } from '../data/sheipaData'
import { EASE, fmtInt, RISE } from '../motion'
import { Expand } from './Expand'
import { Photo, PhotoCredit } from './Photo'
import { SectionTitle } from './SectionTitle'

/* 高海拔區的新分頁（使用者 2026/12/17：照官網內容加深加廣）：山岳、登山安全、植群帶與花期、動物調查、保育研究。
   資料在 alpineMore.ts，每一句都有官方出處與原文。 */

function Cite({ source, className = 'text-ink-soft' }: { source: Source; className?: string }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={source.quote ? `原文：「${source.quote}」` : undefined}
      className={`inline-flex items-center gap-0.5 text-[11px] underline decoration-current/25 underline-offset-2 hover:decoration-current ${className}`}
    >
      {sourceLabel(source)}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3" />
      <span className="sr-only">（另開新視窗）</span>
    </a>
  )
}

/** show：手機先顯示幾則（其餘按「展開」）；桌機全部顯示 */
export function Facts({ facts, onDark = false, show = 2 }: { facts: readonly AlpineFact[]; onDark?: boolean; show?: number }) {
  return (
    <Expand
      items={facts}
      show={show}
      onDark={onDark}
      className="flex flex-col gap-3"
      render={(f) => (
        <li key={f.text} className={`text-[13px] leading-[1.85] ${onDark ? 'text-white/85' : 'text-ink-soft'}`}>
          {f.text}
          <div className="mt-0.5">
            <Cite source={f.source} className={onDark ? 'text-white/60' : 'text-ink-soft'} />
          </div>
        </li>
      )}
    />
  )
}

const wrap = 'mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-10'

/** 山的照片：預設打開（使用者 2026/12/17），要收起自己按（沒有照片的山不顯示按鈕） */
function PeakPhoto({ p }: { p: Peak }) {
  const [open, setOpen] = useState(true)
  const id = useId()
  if (!p.photo) return null
  return (
    <div className="border-b border-hair">
      <div id={id} hidden={!open}>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: EASE }}>
            <Photo id={p.photo} className="aspect-[4/3]" />
            <PhotoCredit id={p.photo} className="px-5 pt-2" />
          </motion.div>
        )}
      </div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-5 py-2.5 text-[12px] text-primary">
        {open ? '收起照片' : '看照片'}
        <ChevronDown aria-hidden="true" strokeWidth={1.5} className={`size-4 transition-transform duration-500 ${open ? 'rotate-180' : ''}`} />
      </button>
    </div>
  )
}

/* ---------- 山岳：標高剖面＋每座山的卡片 ---------- */

export function PeaksPage() {
  const sorted = [...PEAKS].sort((a, b) => b.elevation - a.elevation)
  return (
    <>
      <section aria-labelledby="peaks-cards-title" className={wrap}>
        <h2 id="peaks-cards-title" className="text-[1.35rem]">
          各山介紹
        </h2>
        <Expand
          items={sorted}
          show={5}
          unit="座山"
          className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3"
          render={(p) => (
            <motion.li {...RISE} key={p.name} id={`peak-${p.name}`} className="flex scroll-mt-32 flex-col overflow-hidden rounded-tile border border-hair bg-surface">
              <PeakPhoto p={p} />
              <div className="flex flex-1 flex-col p-5">
              <p className="kicker text-primary">{p.route}</p>
              <p className="mt-2 flex items-baseline justify-between gap-3">
                <span className="font-serif text-[1.2rem] font-semibold tracking-heading">{p.name}</span>
                <span className="figure text-[1.1rem] text-ink">{fmtInt.format(p.elevation)} m</span>
              </p>
              <div className="mt-3">
                <Facts facts={p.facts} show={1} />
              </div>
              </div>
            </motion.li>
          )}
        />
      </section>
    </>
  )
}

/* ---------- 登山安全與入園 ---------- */

export function SafetySection() {
  return (
    <section aria-labelledby="safety-title" className={`${wrap} pt-16`}>
      <SectionTitle kicker="Before you go" title="入園與登山安全" id="safety-title">
        出發前請以雪霸處與國家公園署公告為準；這裡整理官方提醒的重點。
      </SectionTitle>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {SAFETY.map((g) => (
          <motion.div {...RISE} key={g.topic} className="rounded-tile border border-hair bg-surface p-5">
            <p className="font-serif text-[1.1rem] font-semibold tracking-heading">{g.topic}</p>
            <div className="mt-3">
              <Facts facts={g.facts} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------- 植群帶（由上而下的剖面條）＋花期 ---------- */

const MONTHS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

export function ZoneSection() {
  return (
    <>
      <section aria-labelledby="zones-title" className={wrap}>
        <SectionTitle kicker="Vegetation zones" title="依海拔分帶" id="zones-title">
          從雪東線登山口往上走，植物隨海拔、風與積雪換成不同的群落。海拔範圍照各出處原文，彼此略有出入。
        </SectionTitle>
        <ol className="mt-8 flex flex-col">
          {ZONES.map((z, k) => (
            <motion.li {...RISE} key={z.name} className="grid gap-4 border-t border-hair py-6 md:grid-cols-[12rem_1fr]">
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-1.5 h-10 w-1 rounded-full" style={{ backgroundColor: `color-mix(in srgb, var(--color-primary) ${90 - k * 14}%, #5b6e60)` }} />
                <div>
                  <p className="font-serif text-[1.15rem] font-semibold tracking-heading">{z.name}</p>
                  <p className="figure mt-1 text-[12px] text-ink-soft">{z.range}</p>
                </div>
              </div>
              <div>
                {z.plants.length > 0 && <p className="text-[13px] text-ink">{z.plants.join('、')}</p>}
                <div className="mt-2">
                  <Facts facts={z.facts} show={1} />
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>
      {BLOOM.length > 0 && (
        <section aria-labelledby="bloom-title" className={wrap}>
          <h2 id="bloom-title" className="mt-6 text-[1.35rem]">
            花期
          </h2>
          <p className="mt-2 text-[12px] text-ink-soft">原文只寫「夏季」「盛夏」的，表上以 6～8 月、7～8 月示意；月份以原文為準。</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-[12px]">
              <thead>
                <tr className="text-ink-soft">
                  <th scope="col" className="w-36 pb-2 text-left font-normal">
                    植物
                  </th>
                  {MONTHS.map((m) => (
                    <th key={m} scope="col" className="pb-2 font-normal">
                      {m}月
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BLOOM.map((b) => (
                  <tr key={b.name} className="border-t border-hair">
                    <th scope="row" className="py-2 pr-2 text-left font-serif font-semibold tracking-heading">
                      {b.name}
                      <div className="font-sans text-[11px] font-normal tracking-normal text-ink-soft">{b.label}</div>
                      <div className="font-sans font-normal">
                        <Cite source={b.source} />
                      </div>
                    </th>
                    {MONTHS.map((m, i) => (
                      <td key={m} className="px-0.5 py-2">
                        <span className={`block h-2 rounded-full ${b.months.includes(i + 1) ? 'bg-accent/80' : 'bg-transparent'}`} />
                        <span className="sr-only">{b.months.includes(i + 1) ? `${m}月開花` : ''}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

/* ---------- 動物調查成果 ---------- */

export function SurveySection() {
  if (!SURVEYS.length) return null
  return (
    <section aria-labelledby="survey-title" className={wrap}>
      <SectionTitle kicker="Surveys" title="調查看到了什麼" id="survey-title">
        雪霸處委託的自動相機、鳥類調查在雪山沿線的發現。
      </SectionTitle>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {SURVEYS.map((g) => (
          <motion.div {...RISE} key={g.group} className="rounded-tile border border-hair bg-surface p-5">
            <p className="font-serif text-[1.1rem] font-semibold tracking-heading">{g.group}</p>
            <div className="mt-3">
              <Facts facts={g.facts} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ---------- 保育與研究 ---------- */

function GroupCards({ groups, one = false }: { groups: readonly FactGroup[]; one?: boolean }) {
  return (
    <div className={`grid gap-3 ${one ? '' : 'mt-8 md:grid-cols-2'}`}>
      {groups.map((g) => (
        <motion.div {...RISE} key={g.topic} className="rounded-tile border border-hair bg-surface p-5 sm:p-6">
          <p className="font-serif text-[1.15rem] font-semibold tracking-heading">{g.topic}</p>
          <div className="mt-3">
            <Facts facts={g.facts} show={3} />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

/** 高山地質與水（使用者 2026/12/17：取代保育與研究） */
export function GeologyPage() {
  return (
    <>
      <section aria-labelledby="geo-title" className={wrap}>
        <SectionTitle kicker="Geology" title="岩層、褶皺與碎石坡" id="geo-title">
          雪山山脈是幾千萬年前的海底沉積，被板塊推擠抬升，又被冰凍與融雪一點一點雕成今天的樣子。
        </SectionTitle>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <figure className="overflow-hidden rounded-tile">
            <Photo id="geology-dongba-strata" className="aspect-[16/10]" />
            <PhotoCredit id="geology-dongba-strata" className="mt-2" />
          </figure>
          <figure className="overflow-hidden rounded-tile">
            <Photo id="geology-xueshan-cirque" className="aspect-[16/10]" />
            <PhotoCredit id="geology-xueshan-cirque" className="mt-2" />
          </figure>
        </div>
        <GroupCards groups={GEOLOGY} />
      </section>
      <section aria-labelledby="water-title" className={wrap}>
        <SectionTitle kicker="Water" title="高山湖泊與水源" id="water-title">
          冰河留下的冰斗湖、會乾涸的高山水池，以及從雪霸流出的四條大河。
        </SectionTitle>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
          <figure className="overflow-hidden rounded-tile lg:col-span-5">
            <Photo id="lakes-alpine-pool" className="aspect-[4/3]" />
            <PhotoCredit id="lakes-alpine-pool" className="mt-2" />
          </figure>
          <div className="lg:col-span-7">
            <GroupCards groups={WATER.slice(0, 1)} one />
          </div>
        </div>
        <GroupCards groups={WATER.slice(1)} />
      </section>
    </>
  )
}
