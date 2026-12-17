import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useState } from 'react'
import { PHOTOS } from '../data/photos'
import { sourceLabel, type Hotspot, type Species } from '../data/sheipaData'
import { EASE } from '../motion'
import { Photo } from './Photo'

/**
 * 物種照片＋特徵標註點。照片照原比例顯示（不裁切），標註點的百分比座標才對得準。
 * 標註點：實心小點＋慢速脈動圈；點了在旁邊出現說明（再點一次、按 Esc、點別處收起）。
 */
export function HotspotPhoto({ species, eager = false }: { species: Pick<Species, 'id' | 'photo'> & { hotspots: readonly Hotspot[] }; eager?: boolean }) {
  const photo = PHOTOS[species.photo]
  // 打開的標註點記著是哪一種物種的；換物種自然就收起來
  const [openKey, setOpenKey] = useState<{ sp: string; id: string } | null>(null)
  const open = openKey?.sp === species.id ? openKey.id : null
  const setOpen = (id: string | null) => setOpenKey(id ? { sp: species.id, id } : null)
  const uid = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenKey(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // 直幅照片最高約 70% 畫面高（寬度跟著縮、置中）；橫幅不受影響。標註點用百分比，跟著外框一起縮
  return (
    <div
      className="relative mx-auto rounded-sm"
      style={{ aspectRatio: `${photo.width} / ${photo.height}`, width: `min(100%, calc(70vh * ${(photo.width / photo.height).toFixed(4)}))` }}
      onClick={() => setOpen(null)}
    >
      <Photo id={species.photo} eager={eager} className="absolute inset-0 rounded-sm" />
      {species.hotspots.map((h, i) => {
        const active = open === h.id
        return (
          <div key={h.id} className="absolute" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
            <button
              type="button"
              aria-expanded={active}
              aria-controls={`${uid}-${h.id}`}
              aria-label={`特徵 ${i + 1}：${h.part}`}
              onClick={(e) => {
                e.stopPropagation()
                setOpen(active ? null : h.id)
              }}
              className="group relative -translate-x-1/2 -translate-y-1/2 p-3"
            >
              <span className="absolute inset-3 rounded-full bg-white/70 animate-sp-pulse" aria-hidden="true" />
              <span
                className={`relative flex size-4 items-center justify-center rounded-full border border-white/90 ${
                  active ? 'bg-primary' : 'bg-white/35 backdrop-blur-[2px] group-hover:bg-primary/80'
                }`}
                aria-hidden="true"
              >
                <span className="size-1.5 rounded-full bg-white" />
              </span>
            </button>
          </div>
        )
      })}
      {/* 說明卡：放在照片這一層（不放在標註點裡），手機上左右貼齊照片、不會超出畫面（使用者 2026/12/17：圖卡跑出視窗、畫面可以左右移動）；
          640px 以上才跟著標註點靠左或靠右 */}
      <AnimatePresence>
        {species.hotspots.map((h, i) => {
          if (open !== h.id) return null
          const left = h.x > 58
          const up = h.y > 62
          const vars = { ['--hx' as string]: `${h.x}%`, ['--hy' as string]: `${h.y}%` }
          return (
            <motion.div
              key={h.id}
              id={`${uid}-${h.id}`}
              role="note"
              initial={{ opacity: 0, y: up ? 6 : -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              style={vars}
              className={`glass absolute inset-x-2 z-10 p-4 sm:inset-x-auto sm:w-[min(17rem,62vw)] ${
                left ? 'sm:right-[calc(100%-var(--hx)+1rem)]' : 'sm:left-[calc(var(--hx)+1rem)]'
              } ${up ? 'bottom-[calc(100%-var(--hy)+1rem)]' : 'top-[calc(var(--hy)+1rem)]'}`}
            >
              <p className="kicker text-[10px] text-primary">
                Feature {String(i + 1).padStart(2, '0')} · {h.part}
              </p>
              <p className="mt-2 text-[13px] leading-[1.9] text-ink">{h.note}</p>
              <a
                href={h.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-[11px] text-ink-soft underline decoration-ink/20 underline-offset-2 hover:decoration-primary"
              >
                出處：{sourceLabel(h.source)}
              </a>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
