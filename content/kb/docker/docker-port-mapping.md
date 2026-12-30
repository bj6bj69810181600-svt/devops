---
title: "Nginx 明明在跑，為什麼連不上？從 Docker Port Mapping 追到網站"
date: 2026-12-30
tags:
  - devops/container
  - network
description: "從兩個 Nginx 的 PORTS 欄，比對主機發布、Codespaces 轉送與 HTTP 回應。"
difficulty: 入門
draft: false
---

我在 Rocky Linux 9 上跑了兩個 Nginx。兩行 STATUS 都是 `Up`，PORTS 裡也都有 80。如果我在這台主機上開啟 HTTP 的 80 埠，會連到哪一個？

![兩個 Nginx 都在跑，只有其中一個在 PORTS 欄有箭頭](../../attachments/two.png)

看最後一次 `docker ps` 的兩列。上面那列只有 `80/tcp`，下面名為 `nginx` 的那列多了 `0.0.0.0:80->80/tcp`。**我會先找箭頭，再讀它左邊的數字。** 這次主機的 80 埠會轉到下面那個容器。圖中已裁掉後續另一段操作。

## 兩個 80，分別由誰使用？

在預設 bridge 網路下，每個容器都有自己的網路命名空間，能各自使用 TCP 80。如果綁定位址範圍重疊，協定和主機埠也相同，就可能與其他容器或主機程式衝突。

| 看到的設定 | 能判讀的事 | 還要查什麼 |
| --- | --- | --- |
| `80/tcp` | 映像或容器宣告了 TCP 80，這列沒顯示主機映射 | 程式是否真的監聽 |
| `-p 80:80` | 主機 80 轉到容器 80 | 主機 80 是否已被占用 |
| `-p 8080:80` | 瀏覽器向主機 8080 發出請求，容器仍收 80 | 網頁內容是否正確 |
| `-p 127.0.0.1:8080:80` | 指定主機的 IPv4 loopback | 是否還有其他代理或轉送入口 |

Dockerfile 的 `EXPOSE 80` 用來描述預期使用的埠。`docker run -P` 會為已宣告的埠分配主機埠，實際數字用 `docker port` 查。`-p` 可以自行指定，即使映像沒有寫 EXPOSE 也能用。這些選項都不會替 Nginx 修改 `listen` 設定。

## 從瀏覽器追到容器

我在 12 月 17 日的 GitHub Codespaces 實作用的是 `-p 8080:80`。坐在電腦前看到網頁，中間其實經過兩次轉送。

```mermaid
flowchart LR
 A["瀏覽器"] -->|"HTTPS 私人網址"| B["Codespaces 轉送"]
 B --> C["遠端主機 8080"]
 C -->|"Docker 發布規則"| D["容器 TCP 80"]
 D --> E["Nginx 首頁"]
```

![Codespaces 自動轉送 8080，顯示 Private](../../attachments/ports.png)

當時 Ports 面板出現 8080，右邊是 Private。我回頭看 `docker ps` 時還看到了 `0.0.0.0` 和 `[::]`。它們分別代表 IPv4、IPv6 的萬用綁定位址。Private 描述的是 Codespaces 網址的存取權限，兩處設定作用在不同位置。未指定主機位址的發布通常會綁定所有介面，實際可達範圍還受路由和防火牆影響。

![停止 web 後，這次面板顯示沒有轉送的連接埠](../../attachments/stopped.png)

執行 `docker stop web` 後，我這次的面板顯示沒有轉送的連接埠。再執行 `docker start web`，原來的 8080 映射又出現了。停止容器會讓服務中斷，但同一個容器還記得建立時的設定。其他環境的面板可能保留轉送項目，仍要測試實際回應。

### 在 Linux 主機上能看到哪一段？

![Rocky Linux 主機執行 ip -4 a，底部可見 docker0](../../attachments/bridge.png)

下方是我在課堂主機用 `ip -4 a` 找到的 `docker0`。Linux 上的預設 bridge 通常使用這座虛擬橋接器，容器透過虛擬網卡連上它。一般 NAT 模式下，Docker 會設定轉送規則，讓送往已發布主機埠的流量能到容器埠。這張圖只證明橋接介面存在。要查容器連到哪個網路，還得比對網路設定。

```bash
docker network inspect bridge
docker inspect --format '{{json .NetworkSettings.Networks}}' web
```

同一個自訂 bridge 裡的容器通常可以直接用服務名稱與容器埠互連，例如反向代理連到 `web:80`。此時不必為每個後端都發布主機埠。若使用 Linux 的 host 網路，容器共用主機網路命名空間，`-p` 會被忽略。

## 跟著做，讓兩個首頁回傳不同文字

以下是延伸練習。請在本機 Linux Docker 的 Bash 執行，先確認名稱與 18080、18081 都沒有被占用。使用Docker Engine 28 以上版本，在本機測試時限制到 loopback。遠端 Docker 的 loopback 屬於遠端主機。

```bash
docker run -d --name map-a -p 127.0.0.1:18080:80 nginx:alpine
docker run -d --name map-b -p 127.0.0.1:18081:80 nginx:alpine
```

兩行都建立成功後，再寫入這兩個練習容器的首頁。

```bash
docker exec map-a sh -c 'echo A > /usr/share/nginx/html/index.html'
docker exec map-b sh -c 'echo B > /usr/share/nginx/html/index.html'
docker port map-a 80/tcp
curl -i http://127.0.0.1:18080/
curl -i http://127.0.0.1:18081/
```

預期第一個網址回傳 A，第二個回傳 B。刻意放不同文字，是為了排除「兩個網址都回 200，卻指到同一個網站」的情況。測完只清理這次建立的容器。

```bash
docker stop map-a map-b
docker rm map-a map-b
```

## 網站打不開，我會在哪裡停下來查？

1. 建立時就看到 `port is already allocated`。查 `docker ps` 和主機的 `ss -lntp`（程序資訊依權限而定），確認占用者，先換左邊的主機埠。建立失敗仍可能留下同名容器，用 `docker ps -a` 確認。
2. 狀態是 Up，主機卻連不上。先查 `docker port`，再查程式是否監聽正確的容器埠。程式若只綁容器內的 loopback，從容器網卡進來的請求可能到不了它。
3. 主機測得正確首頁，外部瀏覽器卻打不開。檢查遠端環境、轉送網址、登入狀態與防火牆。這時先保留能正常回應的容器。
4. 回應 404。確認是哪一層回覆，再比對請求路徑與存取日誌。下一篇會先讀我實際收到的 200 紀錄，再用練習重現 404。

**換你判斷**　如果 Nginx 已改成監聽容器的 8080，想讓主機仍使用 18080，哪裡要改？

把發布規則改成 `127.0.0.1:18080:8080`。要更新既有容器的發布設定，一般需先確認資料保存方式，再以新設定重建。只執行 `docker start` 會沿用舊映射。

## 延伸閱讀

- [Docker：Port publishing and mapping](https://docs.docker.com/engine/network/port-publishing/)
- [Docker：Dockerfile reference（EXPOSE）](https://docs.docker.com/reference/dockerfile/#expose)
- [Docker：docker container port](https://docs.docker.com/reference/cli/docker/container/port/)
- [[docker-image-vs-container|從 docker ps 看懂 Image 與 Container]]
- [[docker-logs-and-exec|離開 Shell，網站怎麼還在？用 Docker Logs 與 Exec 追查 Nginx]]
- [[docker-storage-and-bind-mount|重建容器後，首頁怎麼變回去了？用 Volume 與 Bind Mount 保存資料]]
