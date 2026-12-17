import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PHOTOS, photoUrl, type PhotoId } from '../data/photos'

type Props = {
  id: PhotoId
  className?: string
  /** 卡片懸停時放大（外層要有 group） */
  zoomOnHover?: boolean
  eager?: boolean
  style?: CSSProperties
}

/**
 * 照片：object-cover、統一調色（contrast .96、saturate .88）、載入完才淡入。
 * 載入前先鋪照片的平均色，淡入時不會閃白。
 */
export function Photo({ id, className = '', zoomOnHover = false, eager = false, style }: Props) {
  const p = PHOTOS[id]
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  // 外面要絕對定位時就不加 relative（兩個同時寫，CSS 後面那個會贏，框會變成 0 高）
  const pos = /\babsolute\b/.test(className) ? '' : 'relative '

  // 瀏覽器快取裡的照片可能在 React 掛上 onLoad 之前就載完了
  useEffect(() => {
    const img = ref.current
    if (img?.complete && img.naturalWidth > 0) setLoaded(true)
  }, [])

  return (
    <div className={`${pos}overflow-hidden ${className}`} style={{ backgroundColor: p.tint, ...style }}>
      <img
        ref={ref}
        src={photoUrl(id)}
        alt={p.alt}
        width={p.width}
        height={p.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`photo-tone absolute inset-0 h-full w-full object-cover transition-[opacity,scale] duration-900 ease-sp ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${zoomOnHover ? 'group-hover:scale-[1.04]' : ''}`}
      />
    </div>
  )
}

/** 照片下方的小字：地點、出處、授權（公部門照片標機關，Commons 照片標作者） */
export function PhotoCredit({ id, className = '' }: { id: PhotoId; className?: string }) {
  const p = PHOTOS[id]
  const c = p.credit
  const link = 'underline decoration-ink/20 underline-offset-2 hover:decoration-primary'
  return (
    <p className={`text-[11px] leading-relaxed text-ink-soft ${className}`}>
      {p.place && <span>{p.place}　</span>}
      {c.source === 'author' ? (
        <span>照片：{c.by}（{c.license}）</span>
      ) : (
        <>
      {c.source === 'agency' ? '照片：' : '攝影：'}
      <a href={c.page} target="_blank" rel="noopener noreferrer" className={link}>
        {c.by}
      </a>
      ・
      <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className={link}>
        {c.license}
      </a>
      {c.source === 'commons' && '・Wikimedia Commons'}
        </>
      )}
    </p>
  )
}
