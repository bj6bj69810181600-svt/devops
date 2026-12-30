---
title: "離開 Shell，網站怎麼還在？用 Docker Logs 與 Exec 追查 Nginx"
date: 2026-12-30
tags:
  - devops/container
  - devops
description: "用一筆 GET 和一次改檔，分辨日誌、主程序與額外開啟的 Shell。"
difficulty: 入門
draft: false
---

我進到 Nginx 容器裡，把預設首頁改成 `Blog under construction`。輸入 `exit` 回到主機，再查一次 `docker ps`，畫面上還是 `Up 10 minutes`。同樣是離開 Shell，為什麼有時候整個容器會停，這次網站卻還在？

我把這段實作拆成兩個問題。**要回看當時發生的事，用 `docker logs`。要確認容器現在讀得到哪份檔案，用 `docker exec`。**

## 先把日誌讀成時間軸

這是我 2026 年 12 月 17 日在 GitHub Codespaces 執行 `docker logs web` 的節錄。原始日誌含來源位址，這裡只保留事件、時間和 HTTP 欄位。

```text
07:09:07  [notice] 1#1: exit
          Configuration complete; ready for start up
07:11:17  [notice] 1#1: start worker processes
07:12:31  "GET / HTTP/1.1" 200 896
```

| 我讀到的線索 | 能下的判斷 | 還不能下的判斷 |
| --- | --- | --- |
| exit | 前一段程序結束 | 單靠這行無法確定原因 |
| start worker processes | Nginx 開始啟動工作程序 | 從外部一定連得進來 |
| GET / | 有請求抵達記錄這一行的服務 | 請求一定來自我的瀏覽器 |
| 200 896 | 這次成功回應，在此格式中送出 896 位元組的回應主體 | 首頁一定是我剛改的版本 |

我原本查的是同一個 `web`，所以在停止再啟動後，還能讀到先前的紀錄。若換成另一個同名容器，原本那段紀錄不會跟著名稱搬過去。

### 為什麼有些程式明明有寫 log，Docker 卻看不到？

```mermaid
flowchart TD
 N["容器中的應用程式"] -->|"標準輸出與標準錯誤"| L["Docker 日誌驅動"]
 L -->|"支援讀取或有本機快取"| C["docker logs"]
 N -->|"只寫一般檔案"| F["容器內的日誌檔"]
 F --> R["讀檔或另設收集器"]
```

官方 Nginx 映像的常見做法，是把 access log 連到 `/dev/stdout`，error log 連到 `/dev/stderr`。如果換成自製映像，程式可能只寫一般檔案。這時要先看它把輸出送到哪裡，再看 Docker 用什麼方式保存。

```bash
docker inspect --format '{{.HostConfig.LogConfig.Type}}' web
docker logs --since 10m --timestamps --tail 30 web
docker logs --follow --tail 10 web
```

第一行查這個容器的日誌驅動。第二行縮小到近十分鐘內最後三十行。第三行先印十行再等新事件，我可以一邊重新整理網頁，一邊比對時間。按 Ctrl+C 結束追蹤，服務仍會繼續執行。

長期運作還要考慮磁碟容量。預設的 `json-file` 若沒有配置輪替，記錄可能一直增長。可以在建立容器時設定 `--log-opt max-size=10m --log-opt max-file=3` 並指定 `--log-driver=json-file`。輪替後較舊的紀錄可能已被移除，外部集中式日誌則有自己的保存規則。

## 再進去看，改的是哪一份首頁？

![用 exec 開啟 sh，覆寫並讀回首頁，離開後 web 仍在執行](../../attachments/exec.png)

截圖第一行的 `web` 因視窗寬度換行。中間的 `cat` 讀回我寫入的內容，最下方的 `docker ps` 顯示容器仍在跑。這次重新整理瀏覽器後，我也看到了修改過的首頁。

```mermaid
flowchart LR
 A["docker run"] --> B["啟動 web 的主程序 Nginx"]
 B --> C["持續處理 HTTP"]
 D["docker exec -it web sh"] --> E["額外啟動 Shell"]
 E --> F["exit 結束這個 Shell"]
```

`-i` 保持標準輸入開啟，`-t` 配置虛擬終端。這次的 Shell 是額外啟動的程序，離開它不影響 Nginx。若建立容器時直接以 `sh` 當主程序，離開後主程序就結束，容器通常也會停止。

| 想做的事 | 我會用的指令 | 前提 |
| --- | --- | --- |
| 看已停止容器的錯誤 | `docker logs --tail 30 web` | 容器仍存在，日誌可讀 |
| 只看一份檔案 | `docker exec web cat /usr/share/nginx/html/index.html` | 容器運作中且有 cat |
| 互動操作 | `docker exec -it web sh` | 映像內有 sh |
| 建立新的練習環境 | `docker run --rm -it alpine sh` | 會建立另一個容器，離開後自動清理 |

在精簡映像裡，找不到 Bash 很常見。有些映像連 Shell 都沒有。遇到 `executable file not found`，先確認指定的程式是否存在。執行 `docker exec` 的輸出通常直接回到目前的終端機，別期待 `docker logs` 一定會留下這次的 `cat` 結果。

## 跟著做，刻意製造一次 404

以下是額外練習。先確認本機 18082 和容器名可用，成功建立後再繼續。

```bash
docker run -d --name log-demo -p 127.0.0.1:18082:80 nginx:alpine
docker logs --tail 5 -f log-demo
```

在同一台 Docker 主機開第二個終端機，等 Nginx 就緒後，比較這兩次回應。

```bash
curl -i http://127.0.0.1:18082/
curl -i http://127.0.0.1:18082/missing-demo.html
docker exec log-demo ls -l /usr/share/nginx/html
```

預設首頁預期回 200，第二次請求預期回 404。回到第一個終端機找兩條 GET，核對路徑和狀態碼。若有對應的 404，就能把調查範圍縮小到這台 Nginx 的路徑、檔案和設定。

### 改完了，怎麼知道真的生效？

只在剛建立的練習容器裡執行。下方會覆寫測試首頁。

```bash
docker exec log-demo sh -c 'echo "check-logs" > /usr/share/nginx/html/index.html'
docker exec log-demo cat /usr/share/nginx/html/index.html
curl -sS http://127.0.0.1:18082/
```

這裡的引號很重要。把 `>` 放在 `sh -c` 的字串裡，重新導向由容器內的 Shell 處理。寫在外面，會由主機 Shell 先處理。預期後兩行都印出 `check-logs`。測完在第一個終端按 Ctrl+C，再清理。

```bash
docker stop log-demo
docker rm log-demo
```

## 沒有看到 GET，接著查什麼？

- **容器已停止**　先看 `docker ps -a` 和停止前的日誌。這時無法用 exec 在裡面開 Shell。
- **請求逾時，記錄也空白**　確認打到正確的主機埠，檢查 access log 是否啟用、輸出位置和查詢時間。請求尚未完成時也可能還沒寫入存取紀錄。
- **有 GET，狀態是 200，內容卻沒變**　先比對容器內檔案和 curl 的本文，再檢查虛擬主機、代理及瀏覽器快取。只看狀態碼會漏掉內容錯誤。

**自我檢查**　如果我直接執行 `docker run nginx`，能看到剛才改過的檔案嗎？

新容器有自己的可寫層。這次修改沒有寫回映像，也沒有另外掛載資料，因此新容器讀到的是原來的首頁。下一篇我把同一份首頁移到主機資料夾，再刪掉容器測一次。

## 延伸閱讀

- [Docker：View container logs](https://docs.docker.com/engine/logging/)
- [Docker：Configure logging drivers](https://docs.docker.com/engine/logging/configure/)
- [Docker：docker container exec](https://docs.docker.com/reference/cli/docker/container/exec/)
- [Docker：docker container logs](https://docs.docker.com/reference/cli/docker/container/logs/)
- [[docker-image-vs-container|從 docker ps 看懂 Image 與 Container]]
- [[docker-port-mapping|Nginx 明明在跑，為什麼連不上？從 Docker Port Mapping 追到網站]]
- [[docker-storage-and-bind-mount|重建容器後，首頁怎麼變回去了？用 Volume 與 Bind Mount 保存資料]]
