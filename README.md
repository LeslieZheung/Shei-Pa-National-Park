# 雪霸國家公園｜雪霸三境

Vite + React + TypeScript + Tailwind CSS（v4）網站，推上 `main` 由 GitHub Actions 自動部署到 GitHub Pages。

## 開發

```bash
npm install
npm run dev       # http://localhost:5173/Shei-Pa-National-Park/
npm run lint      # oxlint
npm run build     # 型別檢查＋建置到 dist/
npm run preview   # 用建置結果預覽：http://localhost:4173/Shei-Pa-National-Park/
```

## 部署到 GitHub Pages

- workflow：`.github/workflows/deploy.yml`（push 到 `main` 或在 Actions 頁手動執行；先 lint、再 build、再部署）。
- **第一次要先到 repo 的 Settings → Pages → Build and deployment → Source 選「GitHub Actions」**，不然部署那一步會失敗。
- `vite.config.ts` 的 `base` 是 `/Shei-Pa-National-Park/`（GitHub Pages 專案網址的路徑）。
  開發、預覽、建置都用同一個 base，所以本機網址也帶這一段。repo 改名時改 `REPO_NAME` 那一行，大小寫要一致。
- 程式裡引用 `public/` 的檔案請用 `import.meta.env.BASE_URL` 組路徑，不要寫死 `/檔名`。

## 雪霸三境設計系統（`src/index.css`）

| 類別 | Token | Tailwind |
|------|-------|----------|
| 底色（暖霧白） | `--sp-mist` #F7F6F2 | `bg-mist` |
| 卡片 | `--sp-paper` | `bg-paper` |
| 文字／次要文字 | `--sp-ink`／`--sp-ink-soft` | `text-ink`／`text-ink-soft` |
| 線條 | `--sp-line` | `border-line` |
| 主題主色／加深 | `--sp-accent`／`--sp-accent-strong` | `bg-accent`、`hover:bg-accent-strong` |
| 主題淡底／淡底文字 | `--sp-accent-soft`／`--sp-accent-ink` | `bg-accent-soft`、`text-accent-ink` |
| 字型 | Noto Serif TC／Plus Jakarta Sans | `font-serif`／`font-sans`（預設） |

三組主題掛在 `<html data-theme="…">`：

| 境 | data-theme | 主色 | 意象 |
|----|-----------|------|------|
| 武陵 | `wuling`（預設） | #2F6B5E 溪澗青 | 七家灣溪 |
| 觀霧 | `guanwu` | #4A6178 雲霧藍 | 檜山雲霧帶 |
| 雪見 | `xuejian` | #8A5A3B 赭岩紅土 | 北坑溪谷 |

- 三組都是降飽和的大地色，底色不變，只換主色系；白字在主色上、主色在暖霧白上對比都 ≥ 4.5:1（WCAG AA）。
- 切換：`src/theme.ts` 的 `useTheme()` 改 `data-theme` 並記在 localStorage（`sp-theme`）；`index.html` 開頁前先套用，避免閃一下預設色。
- 過場：有用到主題色的元素加 `theme-fade`（480ms，只轉顏色）；系統設「減少動態效果」時直接換色。
- 新增一境：`index.css` 加一組 `[data-theme='…']`、`theme.ts` 的 `THEMES` 加一筆、`index.html` 那段小程式的白名單加上去。
