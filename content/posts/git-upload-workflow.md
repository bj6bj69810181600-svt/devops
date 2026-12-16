---
title: 學習歷程：用 Git 把本地檔案上傳到 GitHub
date: 2026-12-14
tags:
  - devops/git
  - blog
description: 從安裝 Git、登入 GitHub、建立 git 資料夾，到 add、commit、push，最後在 GitHub 網頁確認檔案的完整流程與學習紀錄。
draft: false
---
## 課程資訊

| 項目 | 內容 |
|---|---|
| 課程名稱 | Devops |
| 學習主題 | 用 Git 把本地資料夾的檔案上傳到 GitHub 儲存庫 |
| 日期 | 2026-12-14 |
| 本地資料夾 | `C:\Users\<使用者名稱>\Desktop\devops` |
| GitHub 帳號 | `bj6bj69810181600-svt` |
| 本次上傳的檔案 | 這份學習歷程：`content/posts/git-upload-workflow.md` |

## 學習目標

1. 理解 Git（本機的版本控制工具）和 GitHub（雲端的儲存庫網站）的差別
2. 能在自己的電腦完成「安裝 → 登入 → 建立 git 資料夾 → add → commit → push」
3. 能到 GitHub 網頁確認檔案真的上傳成功

## 整體流程

```mermaid
flowchart TD
  S1["1. 安裝 Git 命令列"] --> S2["2. 本地登入 GitHub 帳號"]
  S2 --> S3["3. git init<br/>資料夾變成 git 資料夾"]
  S3 --> S4["4. git add 檔名<br/>指定要上傳的檔案"]
  S4 --> S5["5. git commit -m 註解<br/>這一次先打包到這裡"]
  S5 --> S6["6. git push<br/>上傳到 GitHub 儲存庫"]
  S6 --> S7["7. 到 GitHub 網頁確認"]
```

檔案在 git 裡會經過三個位置：

```mermaid
flowchart LR
  A["工作資料夾<br/>（電腦上的檔案）"] -->|git add| B["暫存區<br/>（準備打包）"]
  B -->|git commit| C["本地儲存庫<br/>（.git 裡的版本紀錄）"]
  C -->|git push| D["GitHub 儲存庫<br/>（雲端）"]
```

---

## 步驟 1：安裝 Git 命令列 ✅

- **目的**：讓電腦可以使用 `git` 指令。
- **做法**：從 git-scm.com 下載 Windows 版安裝。安裝時有兩個地方改掉預設：
  - 預設編輯器從 Vim 改成 **Notepad**（Vim 對新手很難用）
  - 預設分支名稱設為 **main**（跟 GitHub 一致）
- **確認指令**：
  ```
  git --version
  ```
- **實際結果**：
  ```
  git version 2.56.1.windows.2
  ```
- **學到的觀念**：裝完 Git 要重開 PowerShell，新指令才會生效。

## 步驟 2：本地登入 GitHub 帳號 ✅

- **目的**：讓 git 知道「我是誰」，並取得上傳到 GitHub 的權限。
- **2-1 開啟 email 隱私保護**：GitHub 網頁 → Settings → Emails → 開啟「Keep my email addresses private」，取得 noreply 地址。
- **2-2 設定身分**：
  ```
  git config --global user.name "bj6bj69810181600-svt"
  git config --global user.email "<數字ID>+bj6bj69810181600-svt@users.noreply.github.com"
  git config --global --list
  ```
- **2-3 登入**：
  ```
  git credential-manager github login
  ```
  選「Sign in with your browser」，在瀏覽器授權。
- **實際結果**：瀏覽器顯示 **Authentication Succeeded**。

  ![[2026-12-14-github-noreply-email.png]]

  ![[2026-12-14-git-login-success.png]]
- **學到的觀念**：
  - `user.name`、`user.email` 只是 commit 上的署名；真正的上傳權限來自 credential manager 的登入。
  - 公開的 repo 任何人都看得到 commit 的 email，所以要用 noreply 地址保護隱私。
  - `--global` 代表整台電腦都用這組設定，只要設一次。

## 步驟 3：設定本地資料夾變成 git 資料夾 ✅

- **目的**：讓 git 開始追蹤這個資料夾裡的檔案。
- **準備**：先放好 `.gitignore`（不上傳清單），讓 `private/`、`raw/` 這些私人資料不會被上傳。
- **指令**：
  ```
  cd C:\Users\<使用者名稱>\Desktop\devops
  git init
  git status
  ```
- **實際結果**：資料夾裡出現隱藏的 `.git` 資料夾，`git status` 列出紅色的 Untracked files。
- **學到的觀念**：
  - `.git` 存放所有版本紀錄，刪掉就等於刪掉歷史。
  - Untracked（紅色）代表 git 看到了檔案，但還沒被指定要上傳。

## 步驟 4：指定要上傳的檔案（git add） ✅

- **目的**：從所有檔案中，挑出這一次要上傳的檔案，放進暫存區。
- **本次指定的檔案**：這份學習歷程，加上文中用到的兩張截圖（不加的話，GitHub 上的文章會缺圖）
- **指令**（在 `devops` 資料夾執行）：
  ```
  git add content/posts/git-upload-workflow.md
  git add content/attachments/2026-12-14-github-noreply-email.png
  git add content/attachments/2026-12-14-git-login-success.png
  git status
  ```
- **預期結果**：`git status` 裡，這三個檔案出現在 **Changes to be committed** 底下，變成綠色；其他檔案還是紅色。
- **實際結果**：
  - 第一次只 add 了文章，`git status` 顯示一個綠色的 `new file`，兩張截圖還在紅色清單裡；補 add 兩張圖後，三個檔案都變綠色：
    ```
    Changes to be committed:
            new file:   content/attachments/2026-12-14-git-login-success.png
            new file:   content/attachments/2026-12-14-github-noreply-email.png
            new file:   content/posts/git-upload-workflow.md
    ```
  - add 時出現黃色 warning：`LF will be replaced by CRLF the next time Git touches it`。這不是錯誤，是 Windows 和 Linux 換行字元不同的提醒。
  - `content/private/`、`content/raw/` 雖然出現在紅色清單，但 `.gitignore` 只允許裡面的 `README.md` 被加入，私人資料不會上傳。
    （補充：以上是 2026-12-14 當時的結構。之後已改為整個 devops 資料夾當 Obsidian 保管庫，raw、wiki、private、templates 移到根目錄，與 content 平行，只有 content 會發布。）
- **觀念**：`git add 檔名` 只加一個檔案；`git add .` 是加入全部。只加需要的，可以避免不小心上傳不該公開的東西。

## 步驟 5：這一次上傳先到這裡為止（git commit） ✅

- **目的**：把暫存區的內容打包成一個版本，並寫下這一版做了什麼。
- **指令**：
  ```
  git commit -m "新增 Git 上傳流程學習歷程"
  ```
- **預期結果**：顯示 `[main (root-commit) xxxxxxx] 新增 Git 上傳流程學習歷程` 和 `3 files changed`。
- **確認指令**：
  ```
  git log --oneline
  ```
- **實際結果**：
  ```
  [main (root-commit) 7e21444] 新增 Git 上傳流程學習歷程
   3 files changed, 206 insertions(+)
   create mode 100644 content/attachments/2026-12-14-git-login-success.png
   create mode 100644 content/attachments/2026-12-14-github-noreply-email.png
   create mode 100644 content/posts/git-upload-workflow.md
  ```
  ```
  git log --oneline
  7e21444 (HEAD -> main) 新增 Git 上傳流程學習歷程
  ```
  - `root-commit`：這個資料夾的第一個版本。
  - `7e21444`：這個版本的編號。
  - `HEAD -> main`：HEAD 是「目前位置」的標記，代表我現在站在 main 分支的最新版本上。
- **觀念**：commit 只存在自己電腦裡，還沒有上傳。註解要寫清楚，以後才找得到這一版改了什麼。

## 步驟 6：把 commit 上傳到 repository（git push） ✅

- **6-1 先在 GitHub 建立空的儲存庫**：
  1. GitHub 網頁右上角「+」→ **New repository**
  2. Repository name 填 `devops`
  3. 選 **Public**（之後要用 GitHub Pages 做網頁）
  4. **不要**勾選 Add a README、.gitignore、license，保持空的
  5. 按 **Create repository**
- **6-2 連結並上傳**：
  ```
  git remote add origin https://github.com/bj6bj69810181600-svt/devops.git
  git branch -M main
  git push -u origin main
  ```
- **預期結果**：最後出現 `branch 'main' set up to track 'origin/main'`。
- **實際結果**：
  - 建立儲存庫之前先打開網址，看到 GitHub 的 **404** 頁面。原因是儲存庫還不存在；在網頁建好 `devops` 儲存庫後就不再是 404。
  - push 成功：
    ```
    Writing objects: 100% (8/8), 56.47 KiB | 14.12 MiB/s, done.
    To https://github.com/bj6bj69810181600-svt/devops.git
     * [new branch]      main -> main
    branch 'main' set up to track 'origin/main'.
    ```
  - 因為步驟 2 已經用 credential manager 登入，push 時不需要再輸入密碼。
- **觀念**：
  - `remote add origin`：告訴 git 雲端儲存庫的網址，取名叫 origin。只要設一次。
  - `push -u origin main`：把 main 分支推上去；`-u` 讓之後只打 `git push` 就好。

## 步驟 7：到 GitHub 網頁確認 ✅

- **做法**：打開 `https://github.com/bj6bj69810181600-svt/devops`
- **確認項目**：
  - [x] 儲存庫根目錄看得到 `content` 資料夾，顯示 **1 Commit**
  - [x] 點進 `posts` 有 `git-upload-workflow.md`，`attachments` 有兩張截圖
  - [x] 點開檔案，內容和流程圖正常顯示
  - [x] 點「1 Commit」，看到註解「新增 Git 上傳流程學習歷程」和編號 `7e21444`
- **實際結果**：儲存庫已公開在 GitHub 上，根目錄有 `content` 資料夾，紀錄為 1 個 commit。其他項目由我自己逐項確認打勾。
- **觀念**：文中的 `![[圖片]]` 是 Obsidian 語法，GitHub 網頁可能不會顯示圖片；之後用 Quartz 產生網站時才會正常出現。

---

## 指令速查表

| 指令 | 用途 |
|---|---|
| `git --version` | 確認 Git 已安裝 |
| `git config --global user.name "名字"` | 設定 commit 署名 |
| `git config --global user.email "信箱"` | 設定 commit 信箱 |
| `git credential-manager github login` | 本機登入 GitHub |
| `cd 路徑` | 移動到資料夾 |
| `git init` | 把資料夾變成 git 資料夾 |
| `git status` | 查看檔案狀態（紅：未加入，綠：已加入暫存區） |
| `git add 檔名` | 指定要上傳的檔案 |
| `git commit -m "註解"` | 打包成一個版本 |
| `git log --oneline` | 查看版本紀錄 |
| `git remote add origin 網址` | 連結 GitHub 儲存庫 |
| `git push -u origin main` | 上傳到 GitHub |

## 我做的與 AI 協助的

| 步驟 | 我做的 | AI（Claude）協助的 |
|---|---|---|
| 1 | 下載安裝 Git，確認版本 | 說明安裝選項該怎麼選 |
| 2 | 開啟 email 隱私、設定身分、瀏覽器登入 | 說明 noreply 的用途，組好指令 |
| 3 | 執行 `git init`、`git status` | 預先放好 `.gitignore`，確認 `.git` 建立成功 |
| 4–7 | 建立 repo、執行指令、到網頁確認 | 撰寫這份學習歷程，依我的帳號與檔名組好指令 |

## 遇到的問題與解決

| 問題                               | 解決方法                                      |
| -------------------------------- | ----------------------------------------- |
| 不知道 Obsidian 要不要帳號               | 查證後確認不需要，帳號只用於付費的 Sync、Publish            |
| 打開 Obsidian 時進到預設的範例保管庫          | 用「管理保管庫 → 開啟資料夾作為保管庫」改開 `content` 資料夾     |
| 公開 repo 會露出 email                | 開啟 GitHub 的 email 隱私，改用 noreply 地址        |
| 私人筆記可能被上傳                        | 用 `.gitignore` 排除 `private/`、`raw/`       |
| `git add` 出現 LF / CRLF 的 warning | 確認只是換行字元的提醒，不影響檔案內容                       |
| 文章用了截圖，但只 add 了文章                | 用 `git status` 發現圖片還是紅色，補 `git add` 兩張圖   |
| 打開儲存庫網址看到 404                    | 儲存庫還沒建立；在 GitHub 建好空的 `devops` 儲存庫後再 push |

（補充：以上是 2026-12-14 當時的結構。之後已改為整個 devops 資料夾當 Obsidian 保管庫，raw、wiki、private、templates 移到根目錄，與 content 平行，只有 content 會發布。）

## 版本紀錄

| 版本 | 編號 | 註解 | 內容 |
|---|---|---|---|
| 1 | `7e21444` | 新增 Git 上傳流程學習歷程 | 第一次上傳：這份學習歷程與兩張截圖 |
| 2 | （commit 後填寫） | 填入步驟 4～7 的實際結果 | 練習修改已上傳的檔案，再 add → commit → push |

## 反思

- 這次最大的收穫：
- 最不熟悉、還需要練習的指令：
- 我對 add → commit → push 三個步驟的理解：

<!-- related:start -->
## 延伸閱讀
- [[git-7-steps-and-glossary]] — 這 7 個步驟的整理與名詞解釋
<!-- related:end -->
