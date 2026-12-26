# 網工班知識庫規範

撰寫或維護 `wiki/kb/`、`content/kb/` 前先讀這份。隱私、Git、發布的總規則在 `AGENTS.md`，兩者衝突時以 `AGENTS.md` 為準。

目標：把課程教材轉成初學者看得懂、能複習、能實作的教學筆記，並串起各門課的關係。不是摘要，也不是重新排版講義。

## 1. 位置與分類

- `wiki/kb/`：私人。AI 自主維護的筆記，存在私人 repo，不進公開 repo。`draft` 一律保持 `true`。
- `content/kb/`：公開。作者確認過的文章，子資料夾與 `wiki/kb/` 相同。
- 發布是**移動**檔案，不是複製；同一篇不同時存在兩處。

| 資料夾 | 範圍 |
|---|---|
| `cisco/` | Cisco、CCNA |
| `linux/` | Linux |
| `virtualization/` | VMware、虛擬化 |
| `docker/` | Docker、Compose |
| `kubernetes/` | Kubernetes |
| `devops/` | Git、GitHub Actions、CI/CD |
| `aws/` | AWS |
| `monitoring/` | Prometheus、CloudWatch、Observability |
| `security/` | 資訊安全、DevSecOps |
| `integration/` | 跨技術比較與整合架構 |
| `projects/` | 專題實作 |
| `cheatsheets/` | 指令速查與複習 |

- 每篇只放一個資料夾，跨領域關係用標籤和連結表示。有第一篇文章時才建立資料夾。
- 每個資料夾的 `index.md` 是知識索引頁（MOC），依「先備 → 核心 → 實務 → 延伸」排列。
- 一個核心觀念只有一個主要頁面，其他文章連結過去。`wiki/concepts/` 已有同主題時，知識頁完成後把概念頁縮成一句定義加連結，先問作者再改。
- `content/posts/` 的既有文章和網址不變，由知識頁連結過去。

## 2. 命名與 metadata

- 文章：英文 kebab-case，全站不重複，例如 `docker-volume.md`；比較文 `a-vs-b.md`；速查表 `主題-cheatsheet.md`
- 圖片：`YYYY-MM-DD-描述`。私人筆記的圖放 `wiki/kb/attachments/`，發布時移到 `content/attachments/`
- 連結：`[[檔名|顯示文字]]`；索引頁要加資料夾：`[[docker/index|Docker 索引]]`

```yaml
---
title: Docker Image 與 Container
date: 2026-12-25
updated: 2026-12-25
tags:
  - devops/container
  - virtualization
description: 一句話說明這篇解決什麼問題
aliases:
  - 映像檔與容器
difficulty: 入門
source: 教材名稱，章節，頁碼
draft: true
---
```

- `difficulty`：入門、進階、實務三選一。`difficulty` 和 `source` 不會自動顯示在網頁，所以文章開頭要再寫一行。
- `tags`：2–3 個，必須在 `wiki/tags.md`。`aliases` 全站不重複。
- `source` 不寫本機路徑。發布時把 `draft` 改成 `false`。

## 3. 內容來源標示

每一段重要內容都要看得出來源。AI 整理的對話內容不是教材，也不是操作證據。

| 來源 | 提示框 | 條件 |
|---|---|---|
| 老師教材 | `> [!abstract] 老師教材` | 用自己的話整理並附頁碼，不貼原文 |
| AI 補充 | `> [!info] AI 補充` | 附官方文件連結；ChatGPT、Claude 的解釋都屬於這類 |
| 作者提過的問題 | `> [!quote] 我的提問` | 來自匯入對話，可以整理文字，不改變原意 |
| 示意範例 | `> [!example] 示意範例` | 輸出是示意，不是真實結果 |
| 實際操作結果 | `> [!success] 實際操作結果` | 必須找得到截圖、實作紀錄或作者貼出的原始輸出，並寫明環境與日期 |
| 待確認 | `> [!warning] 待確認` | 寫明疑點、版本；教材疑似有誤也用這個 |

不得捏造執行結果、截圖、測試紀錄或教材內容。不代替作者宣稱已經理解，也不代寫心得。

## 4. 教學方式與文章範本

目標是讀起來像逐個問題請教老師，不是條列摘要。

- 先列出初學者會依序問的 4–8 個問題，再寫文章：為什麼需要它 → 沒有它會怎樣 → 它怎麼運作 → 和我學過的技術有什麼關係 → 怎麼設定與驗證 → 實際工作怎麼用。
- 「核心觀念」和「運作流程」的小標題直接用問題，每個回答只推進一步，用到新名詞當場解釋。
- 作者真的問過的問題（`wiki/learning/questions.md`）優先於 AI 想像的問題。
- 每個重要觀念至少有一個具體情境，寫出實際的元件、IP、通訊埠或檔案。
- 每兩到三個觀念放一個「停下來想想」的小題，答案收合。

依主題取捨，沒有內容的章節直接刪除。

````markdown
> 難度：入門｜先備知識：[[…]]｜教材：…，第 … 頁

## 快速理解
這是什麼、為什麼需要、解決什麼問題、沒有它會怎樣

## 核心觀念
由淺入深，保留英文專有名詞並附中文解釋；使用比喻時，寫出比喻不成立的地方

## 運作流程
圖表，加上逐步說明每個元件做什麼

## 指令與設定解析
用途、執行位置、參數、前提、預期結果、驗證方式、常見錯誤與排除

## 容易混淆的觀念
比較表，加上一個情境

## 常見疑問
為什麼要設定、不做會怎樣、怎麼確認成功、出問題先查哪裡

## 實務應用
在網路、系統、雲端、DevOps 工作中的用途，連結已學過的技術

## 複習與自我測驗
必須掌握的重點、觀念題、情境題、指令題

> [!question]- 參考解答
> …

自我檢查標準：能解釋 → 能照做 → 能獨立排錯（由作者自己判斷）

## 資料來源與相關筆記
````

## 5. 圖表

| 想說明的事 | 用什麼 |
|---|---|
| 架構、資料流向、故障排除 | Mermaid `flowchart` |
| 封包往返、API 呼叫 | Mermaid `sequenceDiagram` |
| 分支與合併 | Mermaid `gitGraph` |
| 狀態轉換 | Mermaid `stateDiagram-v2` |
| 多層網路拓樸、需要精確位置 | SVG |
| 技術差異 | Markdown 表格 |

- 一張圖回答一個問題：圖前寫出問題，圖後用一到兩句話說明怎麼看。上限 12 個節點。
- 箭頭標示步驟編號、動作和通訊埠，例如 `① TCP 8080`。編號手動輸入；`autonumber` 在這個網站上看不到數字。
- 不只用顏色區分意義；淺色和深色模式都要檢查。
- 不重製講義裡的圖，依觀念重新繪製。

## 6. 處理一份教材

1. 作者把教材放到 `raw/materials/<主題>/`，並說明衍生筆記能否公開。沒說明就視為**不可公開**。
2. AI 讀完整份教材，列出核心觀念、先備知識、觀念關係、初學者疑問、與現有文章的重複處，把拆分方式寫進該主題的索引頁。
3. AI 直接在 `wiki/kb/` 撰寫，並更新索引頁、`wiki/index.md`、`wiki/sources/index.md`、`wiki/log.md`。拆分方式在批次回報說明，作者隨時可以要求調整。
4. 依第 12 節自動檢查與交叉審查。作者想看時再用第 9 節預覽。
5. 作者同意公開後，移到 `content/kb/`，把連到私人頁面的連結改成純文字。
6. 執行第 10 節檢查，再依 `AGENTS.md` 的 Git 規則提交。沒有作者同意不 push、不合併。

## 7. 匯入 AI 對話與學習紀錄

取得授權的 ChatGPT 直接依下面步驟寫進私人 repo，不產生匯入檔，也不需要作者搬運。沒有存取權限的工具才用匯入檔：放 `raw/imports/<來源>/YYYY-MM-DD-主題.md`，一個檔案一個主題，格式在 `raw/imports/README.md`。

不論哪種方式，都不把完整對話放進私人 repo，只寫整理後的內容；對話裡沒有的問題、輸出和錯誤不可補造。

1. **登記**：在 `wiki/sources/index.md` 加一列，寫對話主題和日期，狀態「已收到」。
2. **隱私檢查**：發現帳密、Token、金鑰、email、他人個資就停止，告訴作者位置，不要把內容抄到別處。
3. **分類**：依下表拆開每一則內容。
4. **去重**：搜尋 `wiki/kb/`、`wiki/concepts/`、`wiki/learning/`。已有主頁就補進去，不另開新頁。
5. **技術檢查**：指令、版本、設定對照官方文件。對話裡的 AI 回答預設是未驗證；有誤就在筆記寫正確版本，並說明原本錯在哪裡。
6. **整合與連結**：寫進 `wiki/kb/`，加上相關文章連結和來源編號。圖表依第 5 節重新檢查，不能直接照貼。
7. **更新狀態**：「已整合」、「部分整合」或「不採用」，並寫明原因與整合到哪裡。匯入原檔保留不改。

| 內容 | 放到哪裡 |
|---|---|
| 提問與完整解釋 | 解釋寫進 `kb/` 主頁的「常見疑問」；`wiki/learning/questions.md` 記問題和連結 |
| 容易混淆的觀念 | `kb/` 主頁的「容易混淆的觀念」；`questions.md` 記一列，類型「混淆」 |
| 錯誤與解決方法 | `wiki/learning/troubleshooting.md`；通用的排除方式再寫進 `kb/` 主頁 |
| 實作環境與成果 | `raw/lab-records/`；`kb/` 只引用有證據的結果 |
| 尚未理解、需要補強 | `wiki/learning/mastery.md` |
| 跨課程關聯 | `kb/integration/`，並從各主頁連結過去 |

## 8. 個人化學習管理

- `kb/` 文章不連到 `wiki/learning/`，也不寫作者的掌握程度；由 `learning/` 連到文章。這樣文章公開時不會帶出個人紀錄。
- `mastery.md` 的「作者確認程度」只有作者能填或明確指示 AI 填：未確認、能解釋、能照做、能獨立排錯。
- AI 可以在「AI 建議複習」欄寫建議和理由，例如同一觀念被問過三次。
- 既有的理解確認問題（`raw/lab-records/comprehension-questions.md`）和作者確認的觀念（`concepts-confirmed.md`）繼續使用，不另建一份。

## 9. 預覽私人筆記

直接對 `wiki/kb` 建置會得到 0 篇，因為它被公開 repo 的 `.gitignore` 排除。把 `content/` 和 `wiki/kb/` 複製到 **repo 外**的暫存資料夾再建置：

```powershell
$src = "$env:TEMP\kb-preview"
Remove-Item $src -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item content $src -Recurse
New-Item "$src\kb" -ItemType Directory -Force | Out-Null
Copy-Item wiki\kb\* "$src\kb" -Recurse -Force
npx quartz build -d $src -o "$env:TEMP\kb-preview-site" --serve
```

`draft: true` 的文章不會出現；預覽時只改暫存副本，不改原檔。暫存資料夾不可放在 repo 內。

## 10. 發布前檢查

- [ ] 用問題帶著讀者走，而不是摘要；重要觀念有情境，需要的地方有圖
- [ ] 指令和版本對照過官方文件，未驗證的標「待確認」
- [ ] 每個「實際操作結果」都有截圖或紀錄可查
- [ ] 建置訊息沒有 `point to pages that are not on the site`（斷連結不會讓建置失敗，要自己看）
- [ ] 沒有連到 `wiki/`、`raw/`、`private/` 的連結，也沒有個人掌握程度與私人對話內容
- [ ] 沒有帳密、Token、金鑰、email、數字 ID、Windows 使用者名稱、本機路徑
- [ ] 沒有講義原文、浮水印截圖、未確認可公開的內容
- [ ] 圖表在淺色和深色模式都正常

## 11. 定期整理

- 每完成一份教材：更新索引頁、標籤字典、維護日誌，檢查重複觀念。
- 每月：列出斷連結、沒有被連結的文章、待確認事項、還沒處理的匯入檔。
- 每季：檢查 Kubernetes、AWS、GitHub Actions 等變動快的主題是否過時。

`wiki/` 內的問題由 AI 直接修正，刪除作者寫的內容前先問。`content/` 先回報，作者同意後才修改或刪除。

## 12. 私人筆記的品質檢查

私人筆記不等作者逐篇審核，靠三道檢查把關：

1. **技術查證**：撰寫時把指令、版本、設定對照官方文件，並附上連結。查不到依據就標「待確認」，不寫成事實。
2. **自動檢查**：每次推送到私人 repo，會執行 `tools/check_kb.py`，檢查 metadata、標籤、斷連結、重複名稱、敏感資訊和禁止的檔案類型。它看不出技術錯誤，通過不代表內容正確。
3. **交叉審查**：新筆記或大幅改寫的筆記，由撰寫者以外的 AI 審查，登記在 `wiki/handoff.md` 的「待交叉審查」。確定的錯誤附官方來源直接修正；有爭議的標「待確認」，留到批次回報。審查結果寫進 `wiki/log.md`。

交叉審查不能取代作者的學習確認，也不能取代公開前的作者審查。
