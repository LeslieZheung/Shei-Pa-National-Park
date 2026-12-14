import { useCallback, useEffect, useState } from 'react'

/** 雪霸三境：data-theme 的值，跟 index.css 的 [data-theme='…'] 一一對應 */
export const THEMES = [
  {
    id: 'wuling',
    name: '武陵',
    en: 'Wuling',
    keywords: ['七家灣溪', '櫻花鉤吻鮭', '秋楓'],
    primary: '深溪谷青綠',
    accent: '鮭魚紅／楓葉橘',
  },
  {
    id: 'guanwu',
    name: '觀霧',
    en: 'Guanwu',
    keywords: ['雲霧檜木林', '聖稜線', '山椒魚'],
    primary: '雲霧冷杉藍灰',
    accent: '薄霧銀藍',
  },
  {
    id: 'xuejian',
    name: '雪見',
    en: 'Xuejian',
    keywords: ['闊葉森林', '大安溪谷', '泰雅文化'],
    primary: '原始深林墨綠',
    accent: '樹皮暖赭石',
  },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

export const DEFAULT_THEME: ThemeId = 'wuling'

/** localStorage 的鍵；index.html 開頁前那段小程式也用同一個字 */
const STORAGE_KEY = 'sp-theme'

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((t) => t.id === value)
}

function readStoredTheme(): ThemeId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isThemeId(saved) ? saved : DEFAULT_THEME
  } catch {
    // 無痕模式或瀏覽器擋 storage：照預設
    return DEFAULT_THEME
  }
}

/** 目前的境與切換函式；切換＝改 <html data-theme>，並記在這台電腦 */
export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(readStoredTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // 存不了就只在這一頁生效
    }
  }, [theme])

  const setTheme = useCallback((next: ThemeId) => {
    if (isThemeId(next)) setThemeState(next)
  }, [])

  return { theme, setTheme }
}
