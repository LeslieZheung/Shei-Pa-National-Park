import { useSyncExternalStore } from 'react'

/** 手機寬度（639px 以下）；高海拔區的伸縮按鈕用 */
const MQ = '(max-width: 639px)'

function subscribe(cb: () => void) {
  const m = window.matchMedia(MQ)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MQ).matches,
    () => false,
  )
}

