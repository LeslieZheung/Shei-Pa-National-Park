import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useIsMobile } from '../useIsMobile'

/* 手機版伸縮（使用者 2026/12/17：手機一頁到底太長，要有伸縮按鈕）
   手機（寬度 639px 以下）先只顯示前幾項，按「展開」看全部；桌機一律全部顯示、沒有按鈕。 */

/** items 的前 show 項一定顯示；手機上其餘的收起來，按鈕寫「展開其餘 N {unit}」 */
export function Expand<T>({
  items,
  show,
  unit = '則',
  render,
  className,
  as = 'ul',
  onDark = false,
}: {
  items: readonly T[]
  show: number
  unit?: string
  render: (item: T, i: number) => ReactNode
  className?: string
  as?: 'ul' | 'ol' | 'div' | 'tbody'
  onDark?: boolean
}) {
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const id = useId()
  const folded = mobile && !open && items.length > show
  const shown = folded ? items.slice(0, show) : items
  const Tag = as
  const button = mobile && items.length > show && (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      onClick={() => setOpen(!open)}
      className={`mt-3 inline-flex items-center gap-1 text-[12px] ${onDark ? 'text-white/80' : 'text-primary'}`}
    >
      {open ? '收起' : `展開其餘 ${items.length - show} ${unit}`}
      <ChevronDown aria-hidden="true" strokeWidth={1.5} className={`size-4 transition-transform duration-500 ${open ? 'rotate-180' : ''}`} />
    </button>
  )
  if (Tag === 'tbody') {
    return (
      <>
        <tbody id={id} className={className}>
          {shown.map(render)}
        </tbody>
        {button && (
          <tbody>
            <tr>
              <td colSpan={99}>{button}</td>
            </tr>
          </tbody>
        )}
      </>
    )
  }
  return (
    <>
      <Tag id={id} className={className}>
        {shown.map(render)}
      </Tag>
      {button}
    </>
  )
}
