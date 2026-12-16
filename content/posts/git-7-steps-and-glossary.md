---
title: Git 上傳 GitHub 的 7 個步驟與名詞解釋
date: 2026-12-14
tags:
  - devops/git
  - blog
description: 從安裝 Git 到在 GitHub 網頁看到檔案的 7 個步驟操作，以及 commit、節點、HEAD、origin、暫存區等常見名詞的白話解釋。
draft: false
---
這篇整理把本地資料夾的檔案上傳到 GitHub 的完整流程，以及過程中會遇到的名詞。實際操作的紀錄寫在 [[git-upload-workflow]]。

## 一張圖看懂整個流程

```mermaid
flowchart LR
  A["工作資料夾<br/>電腦上的檔案"] -->|git add| B["暫存區<br/>準備打包"]
  B -->|git commit| C["本地儲存庫<br/>.git 裡的版本"]
  C -->|git push| D["遠端儲存庫<br/>GitHub"]
```

檔案從電腦到 GitHub 要經過三個動作：**挑選（add）→ 打包（commit）→ 上傳（push）**。

---

## 7 個步驟

### 步驟 1：安裝 Git 命令列

從 git-scm.com 下載 Windows 版安裝。建議改兩個選項：

- 預設編輯器改成 **Notepad**
- 預設分支名稱設為 **main**

確認安裝成功：

```
git --version
```

看到 `git version 2.xx.x` 就完成了。如果顯示找不到 git，關掉 PowerShell 重開。

### 步驟 2：本地登入 GitHub 帳號

**2-1 設定身分**：commit 上的署名，整台電腦設一次就好。

```
git config --global user.name "GitHub帳號"
git config --global user.email "noreply信箱"
git config --global --list
git config --global core.quotepath false
```

`core.quotepath false` 讓 `git status` 等輸出直接顯示中文等非 ASCII 檔名，不會變成 `\345\260\217` 這種跳脫碼。它只改變 Git 顯示檔名的方式，不會解決所有中文編碼問題，例如 Windows PowerShell 5.1 讀取沒有 BOM 的 UTF-8 腳本時造成的 commit 訊息亂碼，就要用其他方法處理。

建議先到 GitHub → Settings → Emails 開啟「Keep my email addresses private」，改用 noreply 信箱，公開的 repo 才不會露出真實 email。

**2-2 登入取得上傳權限**：

```
git credential-manager github login
```

在瀏覽器按授權，看到 **Authentication Succeeded** 就完成。之後上傳不用再輸入密碼。

### 步驟 3：把資料夾變成 git 資料夾

```
cd C:\你的\資料夾路徑
git init
git status
```

`git init` 會建立隱藏的 `.git` 資料夾，所有版本紀錄都存在裡面，不能刪。

建議在 `git init` 前先放好 `.gitignore`，列出不要上傳的檔案或資料夾，例如私人筆記。

### 步驟 4：指定要上傳的檔案

```
git add 檔案路徑
git status
```

- `git add 檔名`：只加入指定的檔案
- `git add .`：加入全部（要小心，可能加到不該公開的東西）

加入後，`git status` 裡的檔案會從紅色變成綠色，出現在 **Changes to be committed** 底下。

如果文章裡有用到圖片，圖片也要一起 add，不然上傳後會缺圖。

### 步驟 5：打包這一次的版本

```
git commit -m "這一版做了什麼"
git log --oneline
```

commit 完會得到一個版本編號，例如 `7e21444`。**這時候還沒有上傳**，版本只存在自己電腦裡。

### 步驟 6：上傳到 GitHub 儲存庫

**6-1** 先在 GitHub 網頁建立空的儲存庫：右上角「+」→ New repository → 取名 → 選 Public → **什麼都不要勾** → Create repository。

**6-2** 連結並上傳：

```
git remote add origin https://github.com/帳號/儲存庫名稱.git
git branch -M main
git push -u origin main
```

`remote add` 和 `-u` 只有第一次需要。之後每次上傳只要：

```
git add 檔名
git commit -m "註解"
git push
```

### 步驟 7：到 GitHub 網頁確認

打開 `https://github.com/帳號/儲存庫名稱`，確認：

- 看得到上傳的資料夾和檔案
- commit 數量正確
- 點開 commit 紀錄，註解和編號跟本機一致

---

## 名詞解釋

### 工具與地點

| 名詞 | 白話解釋 |
|---|---|
| **Git** | 裝在自己電腦上的版本控制工具，負責記錄檔案的每一個版本 |
| **GitHub** | 放 Git 儲存庫的網站，讓版本可以存在雲端、分享給別人 |
| **命令列（CLI）** | 用打字下指令操作電腦的介面，例如 PowerShell |
| **Git Credential Manager** | Git 內建的登入小幫手，幫你記住 GitHub 的登入狀態 |
| **noreply 信箱** | GitHub 提供的代用 email，放在 commit 上保護真實信箱 |

### 儲存庫與檔案狀態

| 名詞 | 白話解釋 |
|---|---|
| **儲存庫（repository、repo）** | 一個被 Git 管理的專案，包含所有檔案和版本紀錄 |
| **本地儲存庫** | 在自己電腦上的儲存庫，也就是 `.git` 資料夾 |
| **遠端儲存庫（remote）** | 在 GitHub 上的儲存庫 |
| **`.git` 資料夾** | 存放所有版本紀錄的隱藏資料夾，刪掉就失去歷史 |
| **`.gitignore`** | 「不要上傳」清單，列在裡面的檔案 git 會略過 |
| **工作資料夾（working directory）** | 你平常看到、編輯的檔案 |
| **暫存區（staging area）** | `git add` 之後、`git commit` 之前，「準備打包」的區域 |
| **Untracked** | 紅色：git 看到了，但從來沒被加入過的新檔案 |
| **Modified** | 紅色：已經被追蹤過，但內容有修改、還沒 add 的檔案 |
| **Changes to be committed** | 綠色：已經 add、等待 commit 的檔案 |

### 版本與歷史

| 名詞 | 白話解釋 |
|---|---|
| **commit** | 動詞是「打包一個版本」，名詞是「那個版本」 |
| **commit 節點（node）** | 版本歷史圖上的一個點，每做一次 commit 就多一個節點；節點數就是版本數 |
| **hash（版本編號）** | 每個 commit 的唯一編號，完整是 40 碼，平常只顯示前 7 碼，例如 `7e21444` |
| **父節點（parent）** | 上一個版本。每個新節點都指向父節點，連成歷史鏈 |
| **root-commit** | 第一個 commit，沒有父節點 |
| **commit 訊息（`-m`）** | 寫給未來自己看的註解，說明這一版改了什麼 |
| **`git log`** | 查看版本歷史；加 `--oneline` 一版一行，加 `--graph` 畫成樹狀 |
| **diff** | 比較兩個版本差在哪，紅色是刪掉、綠色是加上（`git diff` 看還沒 add 的修改，`git diff --staged` 看已經 add 的） |
| **revert** | 新增一個版本來撤回某次修改，舊紀錄保留，不會刪除歷史 |

### 分支與標籤

| 名詞 | 白話解釋 |
|---|---|
| **分支（branch）** | 一條獨立的版本線，可以分岔出去做實驗，之後再合併回來 |
| **main** | 預設的主分支名稱 |
| **HEAD** | 「目前位置」的標記，指向你現在所在的分支與版本 |
| **origin** | 遠端儲存庫的預設暱稱，代替一長串 GitHub 網址 |
| **origin/main** | GitHub 上 main 分支的位置。和本機的 main 指在同一個節點，代表兩邊同步 |

> **節點和標籤不一樣**：節點（commit）做出來就不會變；`main`、`HEAD`、`origin/main` 是貼在節點上的標籤，每次 commit 或 push 都會往前移動。

### 上傳相關

| 名詞 | 白話解釋 |
|---|---|
| **push** | 把本機的 commit 上傳到遠端儲存庫 |
| **`-u`（upstream）** | 第一次 push 時記住「推到 origin 的 main」，之後只要打 `git push` |
| **pull** | 反過來，從遠端把新版本下載回本機（多台電腦或多人合作時用到） |
| **clone** | 把整個遠端儲存庫複製一份到本機 |

### 常見訊息

| 訊息 | 意思 |
|---|---|
| `LF will be replaced by CRLF` | Windows 和 Linux 的換行字元不同，git 提醒會自動轉換；不是錯誤 |
| GitHub 網頁顯示 **404** | 這個網址沒有東西，通常是儲存庫還沒建立，或名稱打錯 |
| `Repository not found` | push 時找不到遠端儲存庫，同上 |
| `rejected ... fetch first` | 遠端有本機沒有的版本（例如建立時勾了 README）。先 `git fetch`，再用 `git status` 或 `git log --oneline --graph --all` 看本地與遠端是否分岔：只有遠端多了新版本，就用 `git pull --ff-only`；兩邊都有新版本（分岔），先看清楚差異，再決定用 merge 或 rebase 整合，不要直接 force push |

---

## 指令速查

```
git --version                     確認安裝
git config --global --list        查看設定
git init                          建立 git 資料夾
git status                        查看檔案狀態
git add 檔名                       加入暫存區
git commit -m "註解"               打包版本
git log --oneline --graph --all   查看版本樹
git diff                          比較還沒 add 的修改
git revert HEAD --no-edit         新增一個版本撤回上一次 commit
git remote add origin 網址         連結 GitHub（第一次）
git push -u origin main           第一次上傳
git push                          之後的上傳
```

<!-- related:start -->
## 延伸閱讀
- [[git-upload-workflow]] — 實際操作這 7 個步驟的學習紀錄
<!-- related:end -->
