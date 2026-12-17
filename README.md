# 雪霸國家公園｜雪霸山林誌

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

## 雪霸三境設計系統（`src/index.css`，林保署風格）

原則：不搶眼的自然大地色、襯線／無襯線對比、極度克制的動態；版面走林業署網站的格狀色塊（深綠頂部列、大照片＋實色資訊色塊、深色頁尾）。三境共用暖霧紙白底，只換主色、輔色、深色帶與環境光暈。

| 設計變數 | 共通基底 | 武陵 `wuling`（預設） | 觀霧 `guanwu` | 雪見 `xuejian` |
|----------|----------|----------------------|---------------|----------------|
| 意象 | 宣紙留白、自然呼吸 | 七家灣溪、櫻花鉤吻鮭、秋楓 | 雲霧檜木林、聖稜線、山椒魚 | 闊葉森林、大安溪谷、泰雅文化 |
| `--bg-base` | #F7F6F2 暖霧白 | 同 | 同 | 同 |
| `--bg-surface` | #FFFFFF 85%＋霧面玻璃 | 同 | 同 | 同 |
| `--color-primary` | — | #264E46 深溪谷青綠 | #3B4D59 雲霧冷杉藍灰 | #233D2C 原始深林墨綠 |
| `--color-accent` | — | #C86D51 鮭魚紅／楓葉橘 | #8FA3B0 薄霧銀藍 | #B5894C 樹皮暖赭石 |
| `--color-deep` | — | #1A3D36 | #27353F | #182B20 |
| `--bg-glow` | — | 淡青綠＋暖橘徑向漸層 | 淡藍灰＋霧白徑向漸層 | 淡苔綠＋暖棕徑向漸層 |

Tailwind 對應：`bg-base`、`bg-surface`、`bg-primary`／`text-primary`、`bg-accent`、`text-ink`／`text-ink-soft`、`border-line`、`font-serif`／`font-sans`、`bg-deep`、`rounded-tile`（8px）、`tracking-heading`（0.15em）、`kicker`（11px 大寫 0.25em）；數據用 `figure`（等寬數字）。

- **輔色只當點綴**：`--color-accent` 在暖霧白上對比只有 2.4～3.4:1，用在線條、圓點、圖示、光暈，不當文字或按鈕底色。文字與按鈕用 `--color-primary`（白字對比 8.8～11.8:1）。
- **字型**：標題 Noto Serif TC 600、字距 0.15em；內文 Noto Sans TC，英數字由 Plus Jakarta Sans 顯示（海拔、座標、氣溫加 `figure`）。
- **切換**：`src/park.ts` 的 `usePark()` 改 `<html data-park>`，記在 localStorage（`sp-park`）；`index.html` 開頁前先套用，避免閃一下預設色。
- **過場**：0.8s、`cubic-bezier(0.22, 1, 0.36, 1)`。漸層沒辦法直接 transition，所以主色、輔色與兩個光暈顏色用 `@property` 登記成 `<color>`，在 `<html>` 上一起漸變（深色帶 `--color-deep` 也是），整頁（含光暈）同步換色，元件不用各自加 transition。元件自己的 hover 過場請只轉需要的屬性、時間短（例：`transition-colors duration-150`），不要用 `transition: all`，不然換主題時會疊成兩段過場。系統設「減少動態效果」時直接換色。
- **新增一境**：`index.css` 加一組 `[data-park='…']`、`src/data/sheipaData.ts` 的 `PARKS` 加一筆（含出處）、`index.html` 那段小程式的白名單加上去。
- **照片**：放 `public/photos/`，出處與授權寫在 `src/data/photos.ts`（以林業署、雪霸國家公園為主，依政府網站資料開放宣告註明出處），頁尾自動列出。
