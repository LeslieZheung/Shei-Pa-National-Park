import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages 的專案網址是 https://<帳號>.github.io/<repo 名稱>/，
// 所以所有資源路徑都要加上 repo 名稱當前綴。
// 開發（npm run dev）、預覽（npm run preview）、建置都用同一個 base，
// 本機網址就是 http://localhost:5173/Shei-Pa-National-Park/，路徑寫錯在本機就看得出來。
// （注意：vite preview 時 command 是 'serve'，只在 build 設 base 的話預覽會整頁 404。）
// repo 改名時只要改這一行（大小寫要跟 GitHub 上的 repo 名稱一致）。
const REPO_NAME = 'Shei-Pa-National-Park'

// https://vite.dev/config/
export default defineConfig({
  base: `/${REPO_NAME}/`,
  plugins: [react(), tailwindcss()],
})
