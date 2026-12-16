# DevOps 課程學習筆記（Obsidian + LLM Wiki + Quartz + GitHub Pages）

網站：https://bj6bj69810181600-svt.github.io/devops/

```
在 Obsidian 寫文章 → AI 依 AGENTS.md 整理 wiki 與連結 → 本機 npx quartz build 檢查
→ 本地 commit → 作者審查 → 作者說 OK 才 git push → GitHub Actions 建置 → GitHub Pages
```

## 資料夾結構

```
devops/                 ← 用 Obsidian「開啟資料夾作為 vault」開這個資料夾
├─ AGENTS.md            AI 協作規則（所有 AI 都先讀這份）
├─ CLAUDE.md            讓 Claude Code 讀 AGENTS.md
├─ content/             公開內容（會建置成網站）
│  ├─ index.md          首頁
│  ├─ posts/            文章
│  └─ attachments/      文章用的圖片
├─ templates/           Obsidian 模板（文章、概念）
├─ raw/                 原始素材（不進 Git）：materials、screenshots、lab-records、exports、assignments
├─ wiki/                私人知識庫（不進 Git）：index、log、tags、concepts、sources
├─ private/             私人草稿與舊腳本封存（不進 Git）
├─ quartz.config.yaml   網站設定（baseUrl 不可改）
└─ .github/workflows/   自動部署
```

不進 Git 的範圍由 `.gitignore` 控制；但 `.gitignore` 只能擋「還沒被追蹤」的檔案，所以每次 commit 前都要看實際暫存清單。

## 第一次使用

1. 安裝 Git for Windows、Node.js 24 LTS、Obsidian
2. Obsidian →「開啟資料夾作為 vault」→ 選整個 `devops` 資料夾
3. 在這個資料夾開終端機，執行 `npm ci`（安裝 Quartz 需要的套件）

## 日常寫作（Prompt B 流程）

| 步驟 | 做法 |
|---|---|
| 寫文章 | Obsidian 新增筆記（預設在 `content/posts/`）→ 插入「文章」模板 → 寫完把 `draft` 改成 `false` |
| 整理 | 請 AI「依 AGENTS.md 整理 content/posts/xxx.md」 |
| 安全檢查 | 依 AGENTS.md 第 6 節的檢查清單 |
| 本機預覽 | `npx quartz build --serve`，開終端機顯示的網址 |
| 存檔 | 只 add 審查過的檔案 → commit（英文訊息）→ **不 push** |
| 發布 | 作者確認 OK 後 `git push` |

**不要用：** `git add .`、`npx quartz sync`（會自動 push）、`private/archive/` 裡的舊腳本。

## 備份

- 重大調整前，備份放在 `C:\Users\<使用者>\Backups\`（在 Git 倉庫外，不上傳）
- 共用電腦上請另外複製到自己的隨身碟
- 還原方式寫在每份備份資料夾的 `RESTORE.txt`

## 驗收清單

| 項目 | 怎麼確認 | 應該看到 |
|---|---|---|
| 網站上線 | 開 https://bj6bj69810181600-svt.github.io/devops/ | 首頁標題「yenju 的 DevOps 學習筆記」與文章清單 |
| 文章頁 | 點首頁的文章 | 內容、圖片正常，沒有斷連結 |
| 標籤頁 | 點文章上的標籤 | 列出同標籤的文章 |
| 搜尋 | 用網站搜尋框找「Git」 | 找到相關文章 |
| 關聯圖 | 文章頁右側 Graph | 看到文章之間的連結 |
| 自動部署 | GitHub repo → Actions | 最新一次 push 的 workflow 是綠色 ✓ |
| 私人資料沒有公開 | GitHub repo 首頁檔案清單 | **沒有** raw、wiki、private、.obsidian、PDF |
| 本機建置 | `npx quartz build` | 成功，沒有錯誤 |
| 本機預覽 | `npx quartz build --serve` | 瀏覽器看到和網站一樣的內容 |
| Obsidian | 開 devops vault | 看得到 raw、wiki、content、templates；圖片正常；模板可套用 |
