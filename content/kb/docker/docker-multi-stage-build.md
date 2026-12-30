---
title: "從 1.53 GB 到 105 MB，兩份 Dockerfile 都用了 Multi-stage Build，差在哪？"
date: 2026-12-30
tags:
  - devops/container
  - devops
description: "從 npm ci 失敗到 Nginx 內頁 404，追查 Quartz 靜態網站的建置與執行環境。"
difficulty: 進階
draft: false
---

我把部落格的兩個版本放在一起看，`study-blog:v1` 占了 1.53 GB，`study-blog:v2` 只占 105 MB。原先以為關鍵是把 Dockerfile 拆成兩段，回去看才發現，**第一版早就有兩個 FROM 了。**

真正影響結果的是最後一段從哪個映像開始，以及從前面搬了哪些檔案過來。

## 兩個版本各自要完成什麼工作？

2026 年 12 月 17 日，我在 GitHub Codespaces 建置 Quartz 部落格。第一版需要繼續寫文章和預覽，第二版只需要讓讀者開啟已經產生的網頁。

| | v1 寫作與預覽 | v2 靜態網站 |
| --- | --- | --- |
| 最後階段的基底 | node:22-slim | nginx:alpine |
| 從前一階段帶走 | 整個應用程式工作目錄，含已安裝套件 | 建置完成的 public 目錄 |
| 執行期間 | Quartz 負責建置與預覽 | Nginx 提供靜態檔案 |
| 修改文章後 | 開發流程可重新產生內容 | 要重新建置並部署成品 |

```mermaid
flowchart TD
 A["Markdown、主題與套件清單"] --> B["Node 建置階段"]
 B --> C["Quartz 產生 public 目錄"]
 C -->|"只複製網站成品"| D["新的 Nginx 階段"]
 E["網站路由設定"] --> D
 D --> F["瀏覽器取得 HTML、CSS、JS 和圖片"]
```

v1 的第二段仍以 Node 為基礎。v2 另外從 Nginx 開始，Node、npm 與完整的建置工具不用跟著上線。瀏覽器要執行的 JavaScript 則仍留在網站成品裡。

## 第一次失敗，先看 npm ci 上面的訊息

![Dockerfile.site 第四行 RUN npm ci 失敗，最後顯示 exit code 1](../../attachments/npm-ci.png)

畫面前幾行剛好是 npm 提醒有新版本，但這張截圖真正能確認的只有兩件事。

1. `>>>` 指向 `RUN npm ci`，這時還沒執行後面的 Quartz 建置。
2. 程序回傳結束碼 1。最前面的詳細錯誤沒有拍到，不能只看版本通知就判定要升級。

第一次我只先放了 `package.json` 和 `package-lock.json`。後來把專案的 `.npmrc` 放到安裝之前，再建置就成功了。若等到後面的 `COPY . .`，安裝當下還讀不到設定。

**後續重現紀錄**　AI 在另一個環境使用相同的套件清單與鎖定檔比對。缺少專案設定時，npm 的一致性檢查失敗。套用原專案使用的 `legacy-peer-deps=true` 後安裝成功。這能解釋當時的現象，原始截圖本身沒有留下完整錯誤訊息。

`npm ci` 需要套件清單與鎖定檔相符，影響相依套件解析的設定也需要一致。遇到相同結束碼，先找第一個錯誤，再比較 Node、npm 版本及設定。其他專案不宜直接照搬忽略 peer dependency 衝突的選項。

## 讀懂兩段 Dockerfile

以下依實作整理，把專案需要的非敏感設定直接寫進 npm 指令，方便看出生效時機。實際截圖用的是 `COPY .npmrc ./`。含登入憑證的設定檔要排除在建置上下文之外，私有套件的憑證可透過 BuildKit secret mount 提供。

```dockerfile
FROM node:22-slim AS build
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY . .
RUN npx quartz build

FROM nginx:alpine
COPY --from=build /usr/src/app/public/ /usr/share/nginx/html/
COPY site-nginx.conf /etc/nginx/conf.d/default.conf
```

第一段的 `AS build` 替階段命名。第二段的 `COPY --from=build` 從該階段的檔案系統取資料。最後一行沒有指定 `--from`，所以設定檔來自建置上下文。

換成其他 Quartz 專案，要核對外掛安裝需求及輸出目錄。這個示例應用 `.dockerignore` 排除本機的 node_modules、舊 public、.env 和私人 .npmrc，避免後面的 COPY 蓋回本機檔案。

## 第二次卡關，首頁正常、文章卻回 404

v2 成功跑起來後，我打開首頁有畫面，點文章卻看到 Nginx 的 404。這次我把網址和 public 裡的檔名並排來看。以下用一篇示例文章表示當時的差異。

| 請求路徑 | 磁碟上對應的檔案 |
| --- | --- |
| `/` | `/usr/share/nginx/html/index.html` |
| `/notes/cache` | `/usr/share/nginx/html/notes/cache.html` |

原先 Quartz 預覽伺服器能處理省略副檔名的網址。換成這次的 Nginx 設定後，還需要告訴它多查一次 HTML 檔。下面的範例假設網站掛在根路徑。

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri.html $uri/ =404;
    }
}
```

```mermaid
flowchart TD
 A["收到文章請求"] --> B{"原路徑有檔案？"}
 B -->|"有"| C["使用該檔案"]
 B -->|"沒有"| D{"補上 .html 找得到？"}
 D -->|"有"| C
 D -->|"沒有"| E{"有對應目錄？"}
 E -->|"有"| F["交給目錄與 index 設定"]
 E -->|"沒有"| G["回傳 404"]
```

我加上設定再建置後，原先失敗的文章網址就能正常顯示。若網站掛在子路徑，還得核對網址前綴與檔案位置。

## 回到那兩個大小數字

![建置成功後，v1 與 v2 的 DISK USAGE 和 CONTENT SIZE 比較](../../attachments/stages.png)

看截圖最下方。這兩列是同一個時間點的比較。

| 欄位 | v1 | v2 |
| --- | ---: | ---: |
| DISK USAGE | 1.53 GB | 105 MB |
| CONTENT SIZE | 371 MB | 29.4 MB |

以畫面的十進位單位概算，磁碟用量降低約 **93%**。使用 containerd image store 時，本機可能同時保存壓縮內容和解開的資料。不同映像也能共用部分層。因此這兩欄都不能直接推算下一次拉取要下載幾 MB，刪掉 v1 也不一定能釋出完整的 1.53 GB。

## 跟著做，分開驗證建置和服務

以下練習需要相容的 Quartz 專案、Dockerfile.site 與網站設定。選尚未使用的標籤、容器名稱和主機埠。

```bash
docker build -f Dockerfile.site --target build -t notes-site:builder .
docker run --rm notes-site:builder ls -l /usr/src/app/public
docker build -f Dockerfile.site -t notes-site:release .
docker run --rm notes-site:release nginx -t
```

若第一段沒有產生文章，先查 Quartz 的來源、草稿狀態和輸出路徑。若檔案存在，再查成品有沒有拿到它，以及 Nginx 設定的語法是否正確。

```bash
docker run -d --name notes-site-demo -p 127.0.0.1:18084:80 notes-site:release
docker exec notes-site-demo ls -l /usr/share/nginx/html
curl -i http://127.0.0.1:18084/
curl -i http://127.0.0.1:18084/notes/cache
docker logs --tail 10 notes-site-demo
```

把 `/notes/cache` 換成第一段實際存在的文章路徑，驗證時刻意省略 .html。除了看 200，還要看文章標題，以免讀到預設歡迎頁。最後測一個確實不存在的路徑，預期回 404。測完用 `docker stop notes-site-demo` 和 `docker rm notes-site-demo` 清理練習容器。

**換個情境**　把第二個 FROM 改成 `FROM build`，再刪掉 node_modules，還有同樣效果嗎？

新階段會繼承 build 的檔案層，後來刪檔通常無法把底層已經留下的內容一併從映像移除。從乾淨的執行環境開始，只複製必要成品，就更容易看清楚最後交付了什麼。

## 延伸閱讀

- [Docker：Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [Docker：containerd image store](https://docs.docker.com/engine/storage/containerd/)
- [nginx：try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files)
- [npm：npm ci](https://docs.npmjs.com/cli/commands/npm-ci)
- [[docker-image-vs-container|從 docker ps 看懂 Image 與 Container]]
- [[dockerfile-and-build-cache|只改一行文章，Docker 為什麼還要跑 17 秒？看懂 Dockerfile 與 Build Cache]]
- [[docker-registry-and-image-delivery|Docker Registry 映像檔交付，登出後還能 pull 就算成功了嗎？]]
