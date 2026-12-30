---
title: "重建容器後，首頁怎麼變回去了？用 Volume 與 Bind Mount 保存資料"
date: 2026-12-30
tags:
  - devops/container
  - linux
description: "從 Hello again 的實作紀錄，驗證主機、容器與瀏覽器讀到的資料。"
difficulty: 入門
draft: false
---

我在 Nginx 容器裡把首頁改成 `Blog under construction`，重新整理時確實看到了新文字。後來刪掉容器，用同一個名字、同一份映像再跑一次，畫面又變回 `Welcome to nginx!`。

接著我把首頁放進主機的 `site` 資料夾，再重建一次容器。這回檔案還在。兩次都叫 `web`，差別在於 **Nginx 讀取的那個路徑，背後的資料究竟存在哪裡**。

## 先分清楚，停止和刪除差在哪裡

| 操作 | 容器可寫層 | 下次讀取首頁時 |
| --- | --- | --- |
| 在原容器用 exec 改檔，沒有掛載 | 修改留在這個容器 | 能讀到修改 |
| stop 之後 start 同一個容器 | 可寫層還在 | 一般仍能讀到，除非啟動程序改寫 |
| rm 後用原映像重新 run | 原可寫層已刪除 | 沒有重新掛載就讀到新容器的內容 |
| 刪除後重新掛載同一個主機目錄 | 新容器有新的可寫層 | 掛載位置讀到主機目錄裡的檔案 |

第二列是生命週期的原理說明。當時我有記錄改檔和重建的結果，沒有另外針對改檔後的 stop、start 做對照實驗。

```mermaid
flowchart TD
 A["請求首頁"] --> B["Nginx 讀取 index.html"]
 B --> C{"網站目錄有掛載嗎？"}
 C -->|"沒有"| D["容器可寫層與映像唯讀層"]
 C -->|"Bind Mount"| E["指定的主機目錄"]
 C -->|"Named Volume"| F["Docker 管理的資料卷"]
```

以常見的分層檔案系統為例，原本首頁來自映像的唯讀層。第一次修改時，OverlayFS 會把檔案複製到上層再寫入。這就是為什麼重建後還能看到預設首頁。掛載目錄時，容器改從掛載的來源讀取該路徑，原本在底下的檔案暫時被遮住。

## 12 月 17 日，我怎麼追這一份檔案？

在 GitHub Codespaces 裡，我先建立 `site/index.html`，然後用以下方式啟動 Nginx。這是當時的指令，後面的練習會把網路限制在本機，並把網站目錄設成唯讀。

```bash
docker run -d --name web -p 8080:80 -v "$PWD/site":/usr/share/nginx/html nginx
```

- `$PWD/site` 由執行指令的 Shell 展開。這次終端和 Docker daemon 都在遠端開發環境。若連到另一台 Docker 主機，來源目錄必須存在於 daemon 那一端。
- `/usr/share/nginx/html` 是這份映像預設網站根目錄。Nginx 仍然讀相同路徑。
- `-v` 左側使用主機路徑，這是 Bind Mount。若左側改成資料卷名稱，例如 `webdata`，就是另一種儲存方式。

| 我做的操作 | 當時留下的結果 |
| --- | --- |
| 掛載 site，開啟首頁 | 畫面顯示 Hello from site folder |
| 在主機改成 Hello again | 不必重啟，重新整理就看到新內容 |
| 用 docker exec 在容器內讀檔 | 同樣讀到 Hello again |
| 刪除舊容器，再掛同一個 site 啟動新容器 | 新容器在執行，主機檔案仍有 Hello again |

![刪除並重建 web 後，主機讀取 site/index.html 仍顯示 Hello again](../../attachments/bind.png)

請看最後一行前的指令。這次 `cat site/index.html` 是在**主機**執行的。這張圖驗證了主機檔案仍在，還能看到新容器正在執行。要確認重建後的網站真的提供這份檔案，還得從容器內和 HTTP 各讀一次。圖裡的 `rm -f` 是當時對練習容器的操作，有重要資料時先確認掛載與備份，再正常停止服務。

## Volume 和 Bind Mount 怎麼選？

| 比較 | Bind Mount | Named Volume |
| --- | --- | --- |
| 來源 | 主機上的特定檔案或目錄 | 由 Docker 管理的具名資料卷 |
| 重建時 | 重新掛上相同路徑 | 指定原本的卷名和相同的 Docker 環境 |
| 適合 | 用編輯器更新網站、提供設定檔 | 由應用程式維護的持久資料 |
| 常見錯誤 | 掛錯目錄、權限不足 | 名稱打錯，結果建立另一個空卷 |

有一個差異會直接影響首頁。把空的主機資料夾掛到網站目錄，原本的首頁就看不到了。把全新的空 Volume 掛上去，Docker 預設會把容器該目錄既有內容複製進卷裡，除非指定 `volume-nocopy`。已經有資料的卷不會在每次更新映像時重新初始化。

```mermaid
flowchart LR
 A["開發時直接修改網站"] --> B["Bind Mount"]
 C["應用程式自行維護資料"] --> D["Named Volume"]
 B --> E["另存備份並測試還原"]
 D --> E
```

我在 Rocky Linux 的資料庫練習也看過主機目錄在 MariaDB 啟動後出現資料檔。若日後沿用已初始化的目錄，需要留意版本相容性與權限。官方映像的初始化參數通常只在首次建立資料庫時生效。這是延伸判斷，當次沒有重設密碼再測試。

## 跟著做，從三個位置驗證同一份內容

以下是獨立練習，使用本機 Linux、Bash、Docker Engine 28 以上與 curl。在同一個終端機操作，先確認名稱和 18083 可用。用獨立暫存目錄，避免覆蓋原有首頁。

```bash
site_dir="$(mktemp -d)" || exit 1
chmod 755 "$site_dir"
printf '%s\n' 'first-page' > "$site_dir/index.html"
chmod 644 "$site_dir/index.html"
docker run -d --name bind-demo -p 127.0.0.1:18083:80 \
  --mount "type=bind,src=$site_dir,dst=/usr/share/nginx/html,readonly" nginx:alpine
```

`readonly` 限制從容器這一端寫入，主機仍能修改網站。等啟動完成後，先用 curl 確認看到 first-page，再修改內容。

```bash
curl -fsS http://127.0.0.1:18083/
printf '%s\n' 'second-page' > "$site_dir/index.html"
cat "$site_dir/index.html"
docker exec bind-demo cat /usr/share/nginx/html/index.html
curl -fsS http://127.0.0.1:18083/
```

後三項預期都是 second-page。主機讀得到，代表編輯成功。容器讀得到，代表掛載路徑能看到新內容。最後的 HTTP 回應才驗證讀者看到的結果。

```bash
docker stop bind-demo && docker rm bind-demo
docker run -d --name bind-demo -p 127.0.0.1:18083:80 \
  --mount "type=bind,src=$site_dir,dst=/usr/share/nginx/html,readonly" nginx:alpine
docker inspect --format '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}' bind-demo
docker exec bind-demo cat /usr/share/nginx/html/index.html
curl -fsS http://127.0.0.1:18083/
```

等新容器就緒後，預期 inspect 會顯示 `bind /usr/share/nginx/html false`，後兩項仍為 second-page。這裡的 false 表示容器端不可寫。核對完成後，僅清理本次的測試容器，暫存目錄可自行保留。

```bash
docker stop bind-demo && docker rm bind-demo
```

### 換成具名 Volume，再做一次

原始網站實作用的是 Bind Mount。以下是補充練習，使用兩個短命容器讀寫同一個新卷。先確認 `notes-vol-demo` 尚未存在，已有同名卷就換名稱。

```bash
docker volume create notes-vol-demo
docker run --rm -v notes-vol-demo:/data alpine sh -c 'echo saved > /data/check.txt'
docker run --rm -v notes-vol-demo:/data:ro alpine cat /data/check.txt
```

第一個容器結束後已自動移除。第二個容器若能印出 saved，代表讀到了前一個容器留下的資料。具名卷還在，確認這是自己剛建立且可丟棄的練習卷後，才執行 `docker volume rm notes-vol-demo`。

## 重建後資料像是消失了，先查掛載

1. **主機有檔案，容器裡是空的**　用 `docker inspect` 核對 Mounts 的 Type、Source、Destination。使用 `-v` 時，拼錯的主機路徑可能被建立成空目錄。預設的 `--mount type=bind` 遇到不存在的來源會報錯，比較容易發現問題。
2. **容器能讀檔，瀏覽器卻收到 403**　檢查網站根目錄、首頁名稱、Nginx 工作程序的讀取和目錄搜尋權限，以及 SELinux 政策。以 root 執行 cat 成功，不保證 Nginx 能讀。
3. **資料卷還在，服務看起來像全新安裝**　確認使用的 Docker 主機、卷名和目的地。匿名卷也可能保留下來，重新 run 時卻未自動接回。先盤點舊卷，別急著清理。

**最後想一題**　既然資料可以跟著卷留下來，把容器做成新 Image 可以當備份嗎？

`docker commit` 不會收進掛載卷的資料。資料要能在主機故障或誤刪後救回來，需要另外保留備份並驗證還原。對資料庫還要考慮一致性，不能只看目錄裡有沒有檔案。這也是我從容器儲存回頭看備份時，最值得再驗一次的地方。

## 延伸閱讀

- [Docker：Storage](https://docs.docker.com/engine/storage/)
- [Docker：Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/)
- [Docker：Volumes](https://docs.docker.com/engine/storage/volumes/)
- [[docker-image-vs-container|從 docker ps 看懂 Image 與 Container]]
- [[docker-port-mapping|Nginx 明明在跑，為什麼連不上？從 Docker Port Mapping 追到網站]]
- [[docker-logs-and-exec|離開 Shell，網站怎麼還在？用 Docker Logs 與 Exec 追查 Nginx]]
