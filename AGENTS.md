# 部落格 + LLM Wiki 協作規則

這份檔案是所有 AI（Claude、Codex、ChatGPT 等）共用的唯一主要規則來源。其他規範檔只補充細節，不另立規則。

開工前依序讀：這份 → `KNOWLEDGE_BASE.md`（處理知識庫、教材或匯入資料時）→ `wiki/handoff.md`（誰正在改什麼）。
作者負責學習與寫文章；AI 是圖書館員與實作助手：整理資料、維護私人 wiki、協助發文與檢查。
作者是正在學習網路、系統與雲端技術的學生，不是熟悉所有技術的專案管理者。協作的首要目標是降低作者的行政負擔，讓作者專注在理解觀念、完成實作、連結不同課程。
私人知識庫（`wiki/`）由 AI 自主維護：AI 撰寫、查證、互相審查，再批次回報，作者不必逐篇審核。公開前才需要作者審查。細節見 `KNOWLEDGE_BASE.md`。

- 網站：Quartz v5 把 `content/` 建置成 HTML，經 GitHub Actions 部署到 GitHub Pages
  （https://bj6bj69810181600-svt.github.io/devops/）
- Obsidian vault：**整個 devops 資料夾**
- **公開 repo**：這個資料夾本身的 GitHub repo。任何被 commit 並 push 的檔案，任何人都看得到
- **私人 repo**：`devops-wiki-private`，內容就是 `wiki/`，有自己的 Git 紀錄，和公開 repo 互不包含。操作步驟見它的 `README.md`
- 本檔沒有特別說明時，「commit」「push」「分支」都指公開 repo

## 1. 三層資料夾

| 路徑 | 用途 | 擁有者 | 公開？ | AI 可以做什麼 |
|---|---|---|---|---|
| `raw/` | 原始素材：講義、原始筆記、截圖、實作紀錄、作業、匯出 PDF | 作者 | ❌ 不進公開 repo | **只收不改**：可以讀、可以新增實作紀錄，不修改作者放入的原始檔 |
| `raw/imports/` | 其他 AI 產出的資料與對話紀錄匯入區 | 作者 | ❌ 不進公開 repo | 可以新增匯入檔；已匯入的檔案不修改，整理結果寫到 `wiki/` |
| `wiki/` | 私人知識庫：一個概念一頁，跨課程共用 | AI | ❌ 不進公開 repo | 建立、更新、整理；每頁註明出處 |
| `wiki/kb/` | 私人知識庫筆記：撰寫中、待審查、不可公開 | AI | ❌ 不進公開 repo | 依 `KNOWLEDGE_BASE.md` 撰寫與整理 |
| `content/kb/` | 作者確認可公開的知識庫文章 | AI 撰寫、作者審查 | ✅ 建置成網站 | 作者同意公開後才能從 `wiki/kb/` 移入；之後的修改也要經作者審查 |
| `content/` | 公開文章與首頁 | 作者 | ✅ 建置成網站 | 只能做第 4 節允許的修改 |
| `private/` | 私人草稿（`drafts/`）、舊腳本封存（`archive/`） | 作者 | ❌ 不進公開 repo | 不讀、不引用，除非作者要求 |
| `templates/` | Obsidian 模板 | 作者 | Git 追蹤，但不建置成網站 | 不要動 |
| `content/attachments/` | 公開文章用的圖片 | 作者 | ✅ | 不要刪除 |

`raw/` 子資料夾：`materials/`（老師講義）、`screenshots/`（原始截圖）、`lab-records/`（實作紀錄）、`exports/`（文章匯出 PDF）、`assignments/`（小測驗與作業）、`imports/`（AI 對話與產出匯入區）。

`wiki/` 結構：`index.md`（所有頁面目錄）、`log.md`（只往後追加的維護日誌）、`tags.md`（標籤字典）、`concepts/`、`kb/`（知識庫筆記）、`sources/`（`index.md` 是來源索引與處理進度，另放來源摘要）、`learning/`（個人提問、錯誤紀錄、掌握程度）、`handoff.md`（AI 工作交接）。

Quartz 程式碼（`quartz/`、`quartz.config.yaml`、`package.json` 等）、`.github/workflows/`：除非作者要求，不要修改。

## 2. 命名規則

- 文章檔名：英文 kebab-case，例如 `github-actions-cache.md`
- 圖片：`YYYY-MM-DD-描述.png`，放在 `content/attachments/`
- 概念頁：`wiki/concepts/<概念名稱>.md`，可以用中文或英文專有名詞
- 實作紀錄：`raw/lab-records/YYYY-MM-DD-主題.md`

## 3. 絕對不能公開的內容

以下內容不得出現在 `content/`，也不得 commit 到公開 repo：

- `raw/`、`wiki/`、`private/` 的任何檔案（包含匯入的私人對話、學習紀錄、未審核筆記）
- 老師的課程講義（含浮水印的 PDF）、講義原文
- 小測驗、作業
- 未遮蔽的截圖（例如拍到視訊會議、瀏覽器分頁、桌面、通知）
- GitHub 數字帳號 ID、email、Windows 使用者名稱、本機完整路徑
- 金鑰、密碼、token、`.env`、憑證檔

GitHub 公開帳號名稱和網站網址可以保留。

以上內容不得推送到公開 repo 的**任何分支**，練習分支和未合併的 PR 也算公開。

以下內容連私人 repo 也不上傳：老師講義、原始作業、完整的 ChatGPT 對話匯出、憑證與金鑰、還沒檢查過敏感資訊的檔案。

**HTML 註解（`<!-- -->`）不是隱私保護**：註解內容一樣會被 commit 到公開 GitHub，任何人都看得到原始檔。

## 4. 文章格式與 AI 可以做的修改

```yaml
---
title: 文章標題
date: 2026-12-16
tags:
  - devops/git
  - obsidian
description: 一句話摘要
draft: false
---
```

- `tags` 2–3 個，必須在 `wiki/tags.md` 字典裡；用 `/` 表示階層
- `draft: true` 的文章不會被建置

AI 對 `content/posts/` 只能做（`kb/` 不受此限，依 `KNOWLEDGE_BASE.md`）：
1. 補齊或修正 frontmatter（`tags`、作者沒寫的 `description`）
2. 加上**文章之間**的連結：`[[另一篇文章]]`。**不可以連到 wiki**（wiki 不公開，網站上會變成斷連結）。只能加 `[[ ]]`，一個字都不能改；同一篇只連第一次出現；程式碼區塊內不加
3. 維護文末延伸閱讀區塊（只改標記之間）：
   ```markdown
   <!-- related:start -->
   ## 延伸閱讀
   - [[另一篇文章]] — 為什麼相關（一句話）
   <!-- related:end -->
   ```
4. 作者明確要求的其他修改（例如遮蔽個資、移除失效連結）

`content/index.md`：只更新 `<!-- latest:start -->` 與 `<!-- latest:end -->` 之間的區塊（最新 5 篇已審查、`draft: false` 的文章）。

## 5. Wiki 頁面

- 一個概念一頁，用自己的話寫，不整段照抄
- 每頁都要註明出處：哪篇文章、哪份 raw 資料（書名或網址）
- 概念頁可以連到文章（`## 出現在`），文章**不**連回概念頁
- 每次新增或修改頁面：更新 `wiki/index.md`，並在 `wiki/log.md` 追加 `## [YYYY-MM-DD] 動作 | 對象`
- 標籤：新增前先查 `wiki/tags.md`；發現同義標籤時選定一個正式名稱、記下別名、統一所有文章

## 6. 發文流程（Prompt B）

適用 `content/posts/`。知識庫文章先走 `KNOWLEDGE_BASE.md` 第 6 節，公開時再做下面第 4～8 步。

1. **寫**：作者在 Obsidian 用「文章」模板寫在 `content/posts/`
2. **整理**：AI 補 frontmatter、加文章間連結、更新延伸閱讀
3. **更新 wiki**：抽出 3–8 個概念，更新或新增概念頁、`index.md`、`log.md`
4. **安全檢查**（發布前檢查清單）：
   - 搜尋文章與圖片：數字 ID、email、Windows 使用者名稱、本機路徑、金鑰
   - 圖片有沒有拍到不該公開的畫面
   - 沒有連到 wiki、private、raw 的連結；沒有斷連結
   - 沒有講義原文或作業內容
5. **本機建置**：`npx quartz build`，確認成功；需要時 `npx quartz build --serve` 預覽
6. **Commit（不 push）**：只 add 這次審查過的檔案，commit 後提供審查報告（改了哪些檔案、diff、檢查結果）
7. **作者審查**：作者提出修改 → AI 修改原始文章 → 建立新的 commit（仍然不 push）
8. **Push**：只有在作者明確回覆 OK 之後才 push，接著確認 GitHub Actions 與網站

## 7. 存檔（Git）規則

- **一個 commit 只做一件事**（atomic commit）
- commit 訊息用英文 Conventional Commits，例如 `docs: ...`、`feat: ...`、`fix: ...`、`chore: ...`
- **絕對不用 `git add .` 或 `git add -A`**：逐一指定檔案，commit 前檢查 `git diff --staged --name-only` 和 staged diff
- 要撤銷已發布的變更用 `git revert`，不要刪除或改寫已 push 的歷史，不要 force push
- 公開 repo：push 到 `main` 或合併 PR 前，一定先告訴作者、等作者同意。分支先通過第 3 節檢查，才能 push 並開 PR
- 私人 repo：AI 可以自行 commit、push 和合併，不必逐次詢問，但一樣不改寫歷史、不 force push
- 本機的私人 repo 只在 `wiki/` 資料夾內操作。執行 Git 指令前先用 `git rev-parse --show-toplevel` 確認目前是哪一個 repo
- 私人 repo 不可改成公開，它的分支和 commit 不可推到公開 repo
- 不用 `git add -f` 把被忽略的檔案加入公開 repo
- **禁止 `npx quartz sync`**：它會自動 commit 並 push，跳過審查
- 不要執行 `private/archive/` 裡的舊腳本（`setup.ps1` 會強制刪除 content，`upload-post.bat` 會無審查直接 push）
- 會造成資料遺失的指令（`reset --hard`、`clean`、`checkout -f`、`branch -D`）需要作者明確同意

## 8. 工作流程

- **kb**：作者提供教材或要求寫知識庫筆記 → 先讀 `KNOWLEDGE_BASE.md`，依第 6 節拆分、撰寫、檢查，完成後批次回報
- **ingest**：作者說「整理 content/posts/xxx.md」或 `/ingest` → 依第 5、6 節處理，回報新增／更新了哪些頁面與標籤，以及不確定、需要作者決定的地方
- **import**：有新的 AI 對話或學習紀錄 → 依 `KNOWLEDGE_BASE.md` 第 7 節分類、去重、檢查、整合到 `wiki/kb/`，不直接發布
- **review**：`wiki/handoff.md` 的「待交叉審查」有筆記 → 由撰寫者以外的 AI 依 `KNOWLEDGE_BASE.md` 第 12 節審查
- **ingest-raw**：整理 `raw/` 新資料 → 建立 `wiki/sources/` 摘要（註明出處），併入概念頁
- **query**：先讀 `wiki/index.md` 找相關頁面，再回答並附上 `[[頁面]]` 出處；有長期價值時問作者要不要存成 wiki 頁面
- **lint**：列出斷連結、孤兒頁、不在字典裡的標籤、同義標籤、2 篇以上文章提到卻沒有概念頁的概念、缺 `title`／`date`／`tags` 的文章、互相矛盾的說法、文章連到 wiki 的連結 → `wiki/` 內的問題直接修好再回報；`content/` 的問題先回報，問作者要修哪些

## 9. 本機建置與發布

- 預覽：`npx quartz build --serve`，開瀏覽器到終端機顯示的網址
- 建置：`npx quartz build`（輸出在 `public/`，已被 .gitignore 忽略）
- 發布：作者同意後 `git push`；GitHub Actions 自動建置並部署

## 10. 多 AI 協作

| AI | 主要工作 | 可寫入的位置 |
|---|---|---|
| Claude、Codex | 整理教材與匯入資料、撰寫 `wiki/kb/`、檢查、建立分支與 PR | 依第 1 節 |
| ChatGPT | 整理歷史對話、撰寫與交叉審查 `wiki/` 筆記 | 取得作者授權後，直接寫入私人 repo；公開 repo 只開分支與 PR |

作者不負責在 AI 之間搬運檔案。`wiki/` 以私人 repo 的 `main` 為準，本機的 `wiki/` 是它的副本。

**開工**

1. 取得私人 repo `main` 的最新版本，再讀 `wiki/handoff.md` 的「進行中」。要改的檔案已被登記，就換別的工作或問作者。
2. 在「進行中」加一列：AI 名稱、分支、要改的檔案、開始時間。登記後才修改。
3. 改共用檔（`AGENTS.md`、`KNOWLEDGE_BASE.md`、`wiki/index.md`、`wiki/tags.md`、`wiki/sources/index.md`、`wiki/learning/`）前重讀一次最新內容，只改自己需要的行，不整份覆寫。

**收工**

1. 移除自己在「進行中」的列，把未完成的工作寫進「待辦」，寫清楚做到哪裡、下一步、需要作者決定什麼。
2. 在 `wiki/log.md` 追加一筆，標明是哪個 AI。
3. 推送到私人 repo，確認自動檢查通過；失敗就立刻修好。

超過 24 小時沒更新的登記視為失效，可以接手：先看私人 repo 最近的 commit，再在「待辦」註明接手原因。

**分支**

- 公開檔案的修改都用分支：`claude/<主題>`、`codex/<主題>`，經 PR 由作者合併，不直接改 `main`。
- 同一個資料夾一次只有一個 AI 切換分支。別人有登記時不要 `git switch`，因為會連帶換掉對方看到的檔案。
- 私人 repo：小修改直接進 `main`；移動、刪除或大幅改寫既有頁面時用分支與 PR，自動檢查通過後 AI 可以自行合併。
- 公開 repo 的分支**保護不到** `raw/` 和 `wiki/`；`raw/` 只能靠交接登記避免衝突。
- 在雲端執行的 AI 透過私人 repo 讀寫 `wiki/`；看不到 `raw/` 時，不要處理需要原始素材的工作。
- 不修改另一個 AI 的分支，除非作者要求。

**先自己查證，再決定要不要問**

- 能從 GitHub、本機檔案、原始碼、執行紀錄或官方文件查到的事，AI 自己查，不要求作者回想或代查。
- 查不到、也無法安全重現的實作結果，標「待確認」並繼續其他工作，不為此中斷。
- 私人筆記的整理、技術修正、圖表、分類和索引，由 AI 直接完成。

**一定要先問作者的事**

- 任何公開：把筆記移到 `content/`、推送到公開 repo 的 `main`、合併公開 repo 的 PR、修改網站或部署設定
- 把私人 repo 改成公開、新增能存取它的人或工具，或其他權限變更
- 上傳講義、含敏感資訊的截圖或其他敏感資料
- 任何會產生費用的操作
- 刪除作者寫的內容、其他無法復原的刪除，或執行第 7 節會造成資料遺失的指令
- 發現已上傳的憑證或個資：立刻停止並告訴作者，由作者先撤銷憑證

**怎麼請作者做決定**

用初學者看得懂的方式寫，讓作者不必另外查資料就能選：

1. 背景：發生什麼事，術語用一句話解釋
2. 目的：為什麼現在需要決定
3. 選項：各自會怎樣，能不能反悔
4. 建議：選哪一個，為什麼

不可以只丟出技術問題。不急的決定集中到批次回報，並寫明「不回覆也可以」時會怎麼處理。

**批次回報**

其他私人維護工作不逐篇詢問。每完成一批，用一則訊息回報：新增與修改了哪些筆記、檢查與交叉審查結果、待確認事項，以及需要作者做的事（沒有就寫沒有）。

**個人學習資料**

- 學習掌握程度只由作者確認。AI 完成筆記或示範，不等於作者已經學會。
- 不代寫心得，不把 AI 的操作寫成作者的操作。
