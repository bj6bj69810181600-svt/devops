---
title: "只改一行文章，Docker 為什麼還要跑 17 秒？看懂 Dockerfile 與 Build Cache"
date: 2026-12-30
tags:
  - devops/container
  - devops
description: "比對兩次建置時間，看懂快取失效、建置上下文與 .dockerignore。"
difficulty: 進階
draft: false
---

我在 GitHub Codespaces 裡替部落格加了一行字，重新執行 `docker build -t study-blog:v1 .`。終端機出現一整排 `CACHED`，原本花了 23.4 秒的套件安裝直接跳過了。再往下看，`COPY . .` 卻還是跑了 17.1 秒。

只改一行 Markdown，時間到底花在哪裡？我把 2026 年 12 月 17 日的兩次建置放在一起看。

## 從建置紀錄找出第一個重做的步驟

![改完文章後的建置紀錄，安裝套件沿用快取，最後一次 COPY 花了 17.1 秒](../../attachments/build-cache.png)

先找圖中的 `builder 9/9`，再往下找 `stage-1 4/4`。圖裡是第二次建置，表格左欄的時間來自第一次操作紀錄。

| 步驟 | 第一次 | 改文章後 |
| --- | ---: | ---: |
| 安裝 Git | 22.3 秒 | CACHED |
| npm install 所在步驟 | 23.4 秒 | CACHED |
| 從 builder 複製工作目錄 | 14.6 秒 | CACHED |
| COPY . . | 18.6 秒 | 17.1 秒 |

**17.1 秒只屬於最後一次 COPY。** 再下面還有 `exporting to image` 的 25.3 秒。匯出底下還列了寫入各層和解開映像等細項，直接把所有行的秒數相加會重複計算。

## 指令最後那個點，選了哪些檔案？

```bash
docker build -t study-blog:v1 .
```

`-t` 替建置結果取名。最後的點指定目前目錄為建置上下文（build context）。即使用 `-f docker/Dockerfile.site` 選另一份 Dockerfile，一般 COPY 的來源仍從建置上下文取檔。

| 指令 | 從哪裡取檔 | 放到哪裡 |
| --- | --- | --- |
| `COPY package.json .` | 上下文根目錄的套件清單 | 當前工作目錄 |
| `COPY . .` | 上下文中沒被排除的內容 | 當前工作目錄 |
| `COPY --from=builder /usr/src/app/ .` | builder 階段裡的指定目錄 | 目前階段的工作目錄 |

`COPY . .` 左邊的點和右邊的點屬於不同環境。右邊的位置由 `WORKDIR` 決定。BuildKit 可以增量傳送檔案，因此畫面中的 `transferring context` 數字也不能直接當成新增映像層的大小。

## 為什麼安裝套件可以跳過？

這是當時 v1 的依賴順序。為了安裝 Quartz 外掛，前段已經複製了部分 Quartz 程式與設定，文章則留到最後。

```mermaid
flowchart TD
 A["Node 基底與 Git"] --> B["複製套件清單、鎖定檔和 Quartz 程式"]
 B --> C["安裝套件與外掛"]
 C --> D["把 builder 工作目錄複製到第二階段"]
 D --> E["COPY . . 加入文章"]
 E --> F["匯出映像"]
```

只改文章時，前面四格的輸入沒變。如果先把整個專案複製進去再安裝，每改一篇文章，都可能讓後面的安裝失去快取。

用一個有鎖定檔、安裝時不需要其他原始碼的 Node 專案來看，順序可以這樣安排。

```dockerfile
FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
CMD ["node", "server.js"]
```

- `FROM` 選定基底。`RUN` 在建置時執行，命中快取時可以重用上次結果。
- `CMD` 提供啟動時的預設命令或 ENTRYPOINT 的預設參數。建置時不會因此啟動網站。
- 若安裝腳本要讀取工作區套件或其他設定，也得先把這些輸入放進來。
- 當時 v1 用分號串接兩個安裝指令，第一個失敗後仍可能執行第二個。兩步都必須成功時，適合改成 `RUN npm install && npx quartz plugin install`。

一般 COPY 會比對檔案內容與相關中繼資料。只改修改時間（mtime）通常不會使快取失效。一般 RUN 若前置狀態、指令與相關輸入都相同，遠端套件庫即使有新版，也不會自動讓該步重跑。前面步驟失效，後續依賴它的步驟通常也要重新計算，獨立階段則可能照常命中。

## 後來我檢查了 .dockerignore

本機若已有 `node_modules`，整包複製進映像可能覆蓋剛安裝好的套件，甚至混入其他作業系統的原生模組。下面是給這類專案的排除範例。

```text
node_modules
.git
public
*.log
.env
.env.*
.npmrc
```

`.gitignore` 管 Git 追蹤，`.dockerignore` 管建置上下文。只在前者排除 .env，仍可能被 COPY 帶進映像。若專案需要 npm 設定，應分開管理非敏感參數和登入憑證。若 Quartz 依賴 Git 歷史推算日期，排除 .git 後也要核對文章日期來源。

後來一次透過 Compose 建置寫作環境，我記錄到 COPY 花了 0.6 秒，磁碟用量從 1.53 GB 變成 939 MB。期間也加了設定檔，快取和儲存環境都會影響數字。這組紀錄能提醒我檢查複製範圍，但還不足以把所有改善歸給排除清單。

## 跟著做，讓快取命中與失效各發生一次

以下是延伸練習。請在新的空目錄用 Bash 執行，確認 `notes-cache:demo` 尚未使用，避免蓋掉原本的檔案和標籤。

```bash
printf 'one\n' > article.txt
printf 'base\n' > deps.txt
cat > Dockerfile <<'DOCKER'
FROM alpine:3.22
WORKDIR /demo
COPY deps.txt .
RUN wc -c deps.txt > count.txt
COPY article.txt .
CMD ["cat", "article.txt"]
DOCKER
docker build --progress=plain -t notes-cache:demo .
printf 'two\n' > article.txt
docker build --progress=plain -t notes-cache:demo .
docker run --rm notes-cache:demo
```

第二次預期 `RUN wc` 能沿用快取，最後的 COPY 重新執行。新容器應印出 two。接著改動更前面的輸入。

```bash
printf 'changed\n' > deps.txt
docker build --progress=plain -t notes-cache:demo .
docker run --rm notes-cache:demo cat count.txt
```

預期重新計算的位元組數為 8，包含結尾換行。結果不同時，先確認工作目錄、檔案內容和前後是否使用同一個 builder。

## 建置完成，網站怎麼還是舊的？

我重新建置 v1 後，既有容器在 `docker ps` 的 IMAGE 欄變成一串 ID。標籤已經移到新映像，舊容器仍使用建立當下那份。可以把 blog 換成自己的容器名稱，比對以下兩行。

```bash
docker inspect --format '{{.Image}}' blog
docker image inspect --format '{{.Id}}' study-blog:v1
```

若不同，先確認掛載和資料保存，再以新映像重建容器。若相同，還要查 Bind Mount 是否蓋過映像中的網站目錄，以及瀏覽器打到哪個服務。

**自我檢查**　想重新取得基底映像，也想重新執行建置步驟，要選哪個參數？

`--pull` 會嘗試取得更新的基底，`--no-cache` 會停用這次建置對步驟快取的重用。兩者可以一起使用。日常改文章時，我會先找第一個沒命中快取的步驟。

## 延伸閱讀

- [Dockerfile 指令參考](https://docs.docker.com/reference/dockerfile/)
- [建置快取失效規則](https://docs.docker.com/build/cache/invalidation/)
- [如何減少建置上下文](https://docs.docker.com/build/cache/optimize/)
- [[docker-image-vs-container|從 docker ps 看懂 Image 與 Container]]
- [[docker-multi-stage-build|從 1.53 GB 到 105 MB，兩份 Dockerfile 都用了 Multi-stage Build，差在哪？]]
- [[docker-registry-and-image-delivery|Docker Registry 映像檔交付，登出後還能 pull 就算成功了嗎？]]
