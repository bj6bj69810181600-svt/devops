---
title: "Docker Registry 映像檔交付，登出後還能 pull 就算成功了嗎？"
date: 2026-12-30
tags:
  - devops/container
  - devops
description: "用同名 v2 的實作紀錄，區分 Tag、本機映像 ID、Digest 和交付驗收。"
difficulty: 進階
draft: false
---

把部落格做成 105 MB 的 Nginx 映像後，我替它加上 Docker Hub 的名稱。再執行 `docker images`，清單裡竟然出現兩行 105 MB。這樣就占了 210 MB 嗎？

後來我登出 Docker Hub，再拉一次，終端機回覆 `Image is up to date`。這次又多了一個問題。要把環境交給同學，這樣驗證夠不夠？

## 先看兩個名稱指向哪裡

![docker tag 後，含命名空間與本機名稱的兩列都顯示 105 MB](../../attachments/tag.png)

這是我在 2026 年 12 月 17 日的 GitHub Codespaces 紀錄。看最上面和最下面兩列，兩者的 DISK USAGE 都是 105 MB，CONTENT SIZE 都是 29.4 MB。我比對了原始畫面，當時兩列的映像 ID 也相同。公開圖已遮住帳號和 ID。

`docker tag` 替原本的本機映像加上另一個參照。這次兩個名稱共用同一份映像，不能把兩列直接相加。此時還沒有執行 push，另一台主機也不會因此多出這份映像。

```mermaid
flowchart TD
 A["本機名稱 study-blog:v2"] --> C["同一個本機映像"]
 B["加上命名空間的名稱"] --> C
 B -->|"docker push"| D["Registry 裡的 Repository"]
 D -->|"docker pull"| E["另一台主機的映像"]
 E -->|"docker run"| F["執行中的網站"]
```

### 名稱裡的每一段有什麼用途？

用虛構名稱 `docker.io/example-team/study-blog:v2` 拆開看。

| 欄位 | 範例 | 作用 |
| --- | --- | --- |
| Registry | docker.io | 存放與提供映像內容的服務 |
| Namespace | example-team | 帳號或組織的命名空間 |
| Repository | study-blog | 存放同一組映像的不同版本 |
| Tag | v2 | 方便人選擇版本的標籤 |

如果只寫 `study-blog:v2`，預設的 Docker Hub 命名規則會補上 `docker.io/library/`。推送到自己的空間時要先補上有權限的命名空間。標籤如果省略，通常使用 `latest`，這個名字不保證是最新建置。

## 同樣叫 v2，為什麼還要核對版本？

回頭比對上一篇的建置截圖和這篇的標記截圖，我發現兩次的 `study-blog:v2` 大小相同，**映像 ID 卻不同**。單看兩張圖，無法確定是哪一次操作讓指向改變。但要請同學重現環境，只傳一句「跑 v2」就可能留下疑問。

| 想確認什麼 | 可以查什麼 |
| --- | --- |
| 同一台主機上兩個名稱是否指向同一個本機映像？ | 比對 `docker image inspect` 的 .Id |
| Registry 裡指定的版本究竟是哪個內容？ | 保存 push 或 pull 回報的 manifest 或 index digest |
| 目前容器用的是哪份本機映像？ | 比對容器的 .Image 與本機映像的 .Id |

Tag 在允許更新的儲存庫裡可以改指向。Digest 依內容計算，指向特定的 manifest，或描述多個平台的 image index。比對時要確認雙方看的物件層級一致。多平台映像還要確認目標是 amd64 或 arm64 等哪一個平台。

即使某次畫面中的字首剛好相同，也不應直接拿本機短 ID 當 Registry digest。要精確重拉，應保存完整的 `儲存庫@sha256:摘要` 參照。

## 登出後拉取，這張圖證明了多少？

![登出後執行 docker pull，畫面顯示 Image is up to date](../../attachments/pull.png)

我當時先推送，再登出並拉取同一個名稱。原始紀錄中的 digest 和推送時相符。這次環境在登出後仍可以完成拉取檢查。倒數第二行也留下了關鍵訊息，`Image is up to date`。

| 證據 | 我能確認的範圍 |
| --- | --- |
| 本機 tag 後兩列 ID 相同 | 兩個名稱在這一刻指向同一份本機映像 |
| 推送和拉取回報的 digest 一致 | 這次比對的遠端內容識別一致 |
| Image is up to date | 本機已有對應內容，這次不需要重新下載全部映像層 |
| 在另一台乾淨主機啟動並讀到指定文章 | 才能進一步驗證接收端取得映像並提供預期服務 |

最後一項是我會補做的驗收。當時沒有另一台乾淨主機完整下載的紀錄，也不能單靠登出後的這張圖，保證所有人都能存取。

## 跟著做，先在本機驗證 tag

以下用 Bash 操作。先確認自己有 `study-blog:v2`，且練習用的新標籤尚未使用。如果本機用的是上一篇的 `notes-site:release`，把 source_image 改成該名稱。

```bash
source_image=study-blog:v2
docker image inspect --format '{{.Id}}' "$source_image"
docker tag "$source_image" notes-delivery:demo
docker image inspect --format '{{.Id}}' notes-delivery:demo
```

預期兩次輸出相同。這段只改本機的名稱，不需要登入。若第一次查詢就說找不到映像，先核對 `docker context show` 與 `docker image ls`。

### 進一步練習，交給另一台主機

這一步會真的上傳映像。只使用有權限的測試儲存庫，確認可見性和 lab-v2 沒有被占用，並檢查網站成品、映像層和建置設定沒有私人資料。以下使用自己的 Docker Hub 命名空間，輸入時不要加網址。

```bash
read -r -p 'Docker Hub namespace: ' ns
repo="docker.io/${ns:?請填入自己的命名空間}/study-blog"
docker login
docker tag "$source_image" "$repo:lab-v2"
docker push "$repo:lab-v2"
```

登入依官方流程操作，不把密碼或 Token 寫進命令、Dockerfile 或截圖。我的課堂環境曾出現未加密儲存憑證的提醒，共用主機尤其要確認 credential helper 與登出狀態。`docker logout` 移除本機登入資訊，遠端 Token 需要另外撤銷。

交付時，把 push 輸出的完整 digest 和儲存庫名稱一起交給接收端。接下來在獨立測試主機操作，私人儲存庫需先使用具讀取權限的帳號登入。

```bash
read -r -p '完整映像參照，包含 @sha256: 摘要：' ref
docker pull "$ref"
docker image inspect --format '{{.Os}}/{{.Architecture}}' "$ref"
docker run -d --name delivery-demo -p 127.0.0.1:18085:80 "$ref"
curl -i http://127.0.0.1:18085/
docker logs --tail 10 delivery-demo
```

每一步成功再往下。這裡假設成品為監聽 TCP 80 的 Nginx。服務就緒後，再開一篇已知文章確認標題和版本。測試完可用 `docker stop delivery-demo` 和 `docker rm delivery-demo` 清掉自己的測試容器。

## 交付卡住時，我會先看哪一步？

```mermaid
flowchart TD
 S{"哪一步遇到問題？"} --> A
 S --> C
 S --> E
 S --> G
 A["推送失敗"] --> B["確認 Registry、命名空間與寫入權限"]
 C["拉取失敗"] --> D["確認儲存庫、版本、讀取權限與平台"]
 E["容器啟動失敗"] --> F["查退出狀態與日誌"]
 G["網站還是舊版"] --> H["比對版本、容器、掛載與回應內容"]
```

- **denied**　核對登入的 Registry 和目標名稱。能 pull 公開映像，不代表可以 push 到那個位置。
- **manifest unknown**　檢查儲存庫路徑、標籤和 digest 是否存在。若訊息是 no matching manifest，再看 CPU 架構和作業系統。
- **拉取完成，網站沒變**　舊容器不會自動更新。先記下現行版本、設定與資料掛載，用新容器驗證後再切換。回復舊版本前，還要確認和現有資料格式相容。

## 接收端不能連 Registry 怎麼辦？

可以離線傳送映像。以下兩行分別在來源端與收到檔案的目標端執行，傳送前後另外核對檔案校驗值。

```bash
docker image save -o study-blog.tar notes-delivery:demo
docker image load -i study-blog.tar
```

`save/load` 會保留映像層、設定和匯出的標籤。`export/import` 處理的是容器檔案系統快照，不保留原本完整的映像層歷史與啟動設定。兩者都不能代替掛載資料卷的備份。

**自我檢查**　如果同學說已經成功 pull，能直接宣布網站交付完成嗎？

我會再請他核對預期版本、啟動容器、讀取首頁和一篇內頁，最後比對回應內容。上一回的 Nginx 已經給過我一個例子，首頁能開，內頁仍然可能回 404。

## 延伸閱讀

- [Docker：docker image tag](https://docs.docker.com/reference/cli/docker/image/tag/)
- [Docker：docker image push](https://docs.docker.com/reference/cli/docker/image/push/)
- [Docker：docker login](https://docs.docker.com/reference/cli/docker/login/)
- [Docker：Building best practices（標籤與 digest）](https://docs.docker.com/build/building/best-practices/#pin-base-image-versions)
- [[docker-image-vs-container|從 docker ps 看懂 Image 與 Container]]
- [[dockerfile-and-build-cache|只改一行文章，Docker 為什麼還要跑 17 秒？看懂 Dockerfile 與 Build Cache]]
- [[docker-multi-stage-build|從 1.53 GB 到 105 MB，兩份 Dockerfile 都用了 Multi-stage Build，差在哪？]]
