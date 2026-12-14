import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { sourceHost, type Park, type Trail } from '../data/sheipaData'
import { fmtInt, fmtKm } from '../motion'
import { ElevationProfile } from './ElevationProfile'
import { NoteDrawer } from './NoteDrawer'
import { SectionTitle } from './SectionTitle'

const SCOPE: Record<Trail['lengthScope'], string> = { 'one-way': '單程', 'round-trip': '來回', loop: '環線' }
const BASIS: Record<string, string> = { official: '公布', derived: '依公布範圍', estimated: '推估' }

function Difficulty({ trail }: { trail: Trail }) {
  if (!trail.difficulty) return <span className="text-ink-soft">未分級</span>
  const { level, scale } = trail.difficulty
  return (
    <span className="flex items-center gap-2" aria-label={`難度 ${level}／${scale}`}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: scale }, (_, i) => (
          <span key={i} className={`h-2.5 w-1 rounded-[1px] ${i < level ? 'bg-primary' : 'bg-ink/15'}`} />
        ))}
      </span>
      <span className="figure text-ink">
        {level}/{scale}
      </span>
    </span>
  )
}

/** 經典步道：每張卡片由 10 個節點的海拔陣列畫出爬升曲線；點了打開剖面筆記 */
export function TrailSection({ park }: { park: Park }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = park.trails.find((t) => t.id === openId) ?? null

  return (
    <section id="trails" aria-labelledby="trails-title" className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionTitle id="trails-title" kicker={`${park.en} · Trails · ${String(park.trails.length).padStart(2, '0')}`} title="經典步道">
          里程、時間、難度依雪霸國家公園管理處與台灣山林悠遊網；難度採國家公園步道分級（0～5）。剖面圖的實心點為公布數字，空心點依距離推估。
        </SectionTitle>

        <div className="mt-10 grid gap-3 md:grid-cols-2 lg:gap-4">
          {park.trails.map((t) => (
            <article key={t.id} className="group flex flex-col overflow-hidden rounded-tile border border-hair bg-surface">
              <div className="flex items-end justify-between gap-4 bg-primary px-7 py-5 text-white sm:px-8">
                <div>
                  <p className="kicker text-[10px] text-white/75">{SCOPE[t.lengthScope]} · Difficulty {t.difficulty ? `${t.difficulty.level}/5` : '—'}</p>
                  <h3 className="mt-2 text-2xl text-white">{t.name}</h3>
                </div>
                <p className="figure shrink-0 text-3xl font-medium">
                  {fmtKm.format(t.lengthKm)}
                  <span className="ml-1 text-sm text-white/70">km</span>
                </p>
              </div>
              <div className="flex flex-1 flex-col p-7 sm:p-8">
              <p className="text-[13px] text-ink-soft">{t.route}</p>

              <div className="mt-8">
                <ElevationProfile trail={t} />
              </div>

              <dl className="mt-8 grid grid-cols-3 border-t border-hair text-[13px]">
                <div className="py-4 pr-3">
                  <dt className="kicker text-[10px]">Length</dt>
                  <dd className="figure mt-1.5 text-ink">
                    {fmtKm.format(t.lengthKm)} km<span className="ml-1 text-[11px] text-ink-soft">{SCOPE[t.lengthScope]}</span>
                  </dd>
                </div>
                <div className="border-x border-hair px-3 py-4">
                  <dt className="kicker text-[10px]">Time</dt>
                  <dd className="mt-1.5 leading-snug text-ink">{t.duration.text}</dd>
                </div>
                <div className="py-4 pl-3">
                  <dt className="kicker text-[10px]">Grade</dt>
                  <dd className="mt-1.5">
                    <Difficulty trail={t} />
                  </dd>
                </div>
              </dl>

              <button type="button" onClick={() => setOpenId(t.id)} className="group/btn mt-auto flex items-center gap-2 self-start pt-6 text-[14px] text-primary">
                剖面筆記
                <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 transition-transform duration-700 ease-sp group-hover:translate-x-1" />
              </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <NoteDrawer open={!!open} onClose={() => setOpenId(null)} kicker={`${park.en} · Trail profile`} title={open?.name ?? ''}>
        {open && <TrailNote trail={open} />}
      </NoteDrawer>
    </section>
  )
}

function TrailNote({ trail: t }: { trail: Trail }) {
  const els = t.profile.map((n) => n.elevation)
  return (
    <div>
      <p className="text-[13px] text-ink-soft">{t.route}</p>
      <div className="mt-6">
        <ElevationProfile trail={t} />
      </div>
      {t.note && <p className="mt-6 text-[14px] leading-[2] text-ink-soft">{t.note}</p>}

      <dl className="mt-8 grid grid-cols-3 border-y border-hair text-[13px]">
        <div className="py-4">
          <dt className="kicker text-[10px]">Lowest</dt>
          <dd className="figure mt-1.5 text-ink">{fmtInt.format(Math.min(...els))} m</dd>
        </div>
        <div className="py-4">
          <dt className="kicker text-[10px]">Highest</dt>
          <dd className="figure mt-1.5 text-ink">{fmtInt.format(Math.max(...els))} m</dd>
        </div>
        <div className="py-4">
          <dt className="kicker text-[10px]">Grade</dt>
          <dd className="mt-1.5">
            <Difficulty trail={t} />
          </dd>
        </div>
      </dl>

      <h3 className="mt-10 text-lg">節點海拔</h3>
      <table className="mt-4 w-full text-[13px]">
        <thead>
          <tr className="border-b border-hair text-left text-ink-soft">
            <th scope="col" className="py-2 font-normal">距起點</th>
            <th scope="col" className="py-2 font-normal">海拔</th>
            <th scope="col" className="py-2 font-normal">依據</th>
            <th scope="col" className="py-2 font-normal">地點</th>
          </tr>
        </thead>
        <tbody>
          {t.profile.map((n) => (
            <tr key={n.km} className="border-b border-hair">
              <td className="figure py-2.5 text-ink">{fmtKm.format(n.km)} km</td>
              <td className="figure py-2.5 text-ink">{fmtInt.format(n.elevation)} m</td>
              <td className={`py-2.5 ${n.basis === 'estimated' ? 'text-ink-soft' : 'text-primary'}`}>{BASIS[n.basis]}</td>
              <td className="py-2.5 text-ink-soft">{n.label ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mt-10 text-lg">出處</h3>
      <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-soft">
        {t.sources.map((src, i) => (
          <li key={i}>
            <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline decoration-ink/20 underline-offset-2 hover:decoration-primary">
              {sourceHost(src)}
            </a>
            {src.quote && <span>：「{src.quote}」</span>}
            {src.note && <span>（{src.note}）</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
