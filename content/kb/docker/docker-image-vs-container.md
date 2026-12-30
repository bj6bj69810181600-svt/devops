---
title: "Docker 容器跑去哪了？從 docker ps 看懂 Image 與 Container"
date: 2026-12-26
updated: 2026-12-30
tags:
  - devops/container
  - virtualization
description: 用 Node.js 查版本，對照 Nginx 持續提供服務的情況，練習從容器狀態、結束碼和日誌判斷下一步。
difficulty: 入門
draft: false
---

**入門至進階基礎**　跟著做需要能執行 Linux 容器的 Docker 環境。

我在 GitHub Codespaces 裡用 Docker 查 Node.js 版本。終端機明明印出了版本號，接著用 `docker ps` 查，清單裡卻找不到剛才的容器。

這是我在 2026 年 12 月 17 日留下的操作紀錄。當時使用 Docker Engine 29.9.2。

```console
$ docker run node:22-slim node -v
v22.24.0
```

如果你也遇到這個情況，先別急著重跑。**先輸入 `docker ps -a`，看剛才的容器是否已經完成工作。** 直接再跑一次 `docker run` 會建立另一個容器，反而多了一筆要辨認的紀錄。

## 先看懂這行指令

| 指令片段 | Docker 做了什麼 |
| --- | --- |
| `docker run` | 建立並啟動一個新容器 |
| `node:22-slim` | 選用 Node.js 映像檔，標籤是 `22-slim` |
| `node -v` | 在容器裡執行這個命令，印出版本後結束 |

**Image（映像檔）** 提供程式、相依檔案和預設設定。**Container（容器）** 是從映像檔建立的執行個體，有自己的名稱、狀態和可寫層。同一份 Image 可以建立多個 Container。

這次，容器的主要工作只有查版本。版本印出來，主程序就結束了。沒有指定自動移除或重啟時，容器會停下來，仍可查到它的紀錄。

## Image 與 Container 的底層關係

| 比較項目 | Image（映像檔） | Container（容器） |
|---|---|---|
| 定義 | 程式、依賴檔案與設定的唯讀內容 | 依 Image 建立的執行個體 |
| 生命週期 | 可供多個容器重複使用 | 可建立、啟動、停止及移除 |
| 儲存 | 由唯讀層組成 | 另有自己的可寫層 |
| 查詢 | `docker images` | `docker ps -a` |

```mermaid
flowchart TD
    I["Nginx Image 共用唯讀層"]
    I --> A["Container A<br/>自己的可寫層"]
    I --> B["Container B<br/>自己的可寫層"]
    I --> C["Container C<br/>自己的可寫層"]
```

沒有共用掛載或服務依賴時，修改 A 的可寫層不會影響 B 或 C。刪除 A 後，原 Image 仍存在；需要跨容器生命週期保留的資料，應使用獨立的 Volume 或 bind mount。分層儲存中，一般讀取不會觸發 copy-up；以 OverlayFS 為例，第一次修改下層檔案才會複製到可寫層。

## 從指令到執行程序

```mermaid
flowchart TD
    A["docker run"] --> B["Docker Client 向 daemon 發送請求"]
    B --> C{"本機有指定 Image？"}
    C -->|沒有| D["從 Registry 拉取"]
    C -->|有| E["建立容器與可寫層"]
    D --> E
    E --> F["啟動主程序"]
```

Docker Client 透過 API 向 daemon 發出請求；daemon 負責協調映像檔取得與容器建立。以預設的拉取策略而言，若本機已有指定映像檔，就會直接使用。第一次實作 Nginx 時，終端機曾顯示以下下載訊息（節錄）。

```text
Unable to find image 'nginx:latest' locally
latest: Pulling from library/nginx
…
Status: Downloaded newer image for nginx:latest
```

`latest` 與 `22-slim` 都是標籤，可能指向不同版本。要固定內容，可使用映像檔 Digest；需要更新標籤指向的版本時，可使用 `docker pull`。

### 為什麼容器通常比虛擬機啟動得快？

若把 VMware 的虛擬機和原生 Linux 上的容器畫在一起，就能看出兩者差異。

```mermaid
flowchart TB
    subgraph V["虛擬機"]
      H["硬體"] --> HV["Hypervisor"] --> G["Guest OS 與獨立核心"] --> P["應用程式"]
    end
    subgraph C["Linux 容器"]
      H2["硬體"] --> K["主機 OS 核心"] --> A["容器程序 A"]
      K --> B["容器程序 B"]
    end
```

| 比較 | 虛擬機 | Linux 容器 |
|---|---|---|
| 核心 | 每台具有自己的 Guest OS 核心 | 共用宿主的 Linux 核心 |
| 隔離 | 透過虛擬化邊界 | 使用 Linux 核心的隔離及資源管理功能 |
| 啟動 | 需啟動 Guest OS | 啟動容器中的程序 |
| 實務 | 適合需要獨立作業系統的環境 | 適合打包與交付應用程式 |

Windows 或 macOS 上的 Docker Desktop 執行 Linux 容器時，會共用 Linux 虛擬機的核心。實際隔離強度取決於設定。Docker Engine 負責管理；容器程序仍直接使用 Linux 核心。

| Linux 技術 | 解決的問題 | 例子 |
|---|---|---|
| Namespaces | 程序可以看見哪些資源 | 隔離 PID、網路、主機名稱 |
| cgroups | 能使用多少資源 | 設定 CPU、記憶體上限 |
| 分層檔案系統 | 如何共用映像檔並分開寫入 | 各容器有獨立可寫層 |

這也能串聯到 Kubernetes。Pod 裡的容器仍遵循主程序的生命週期；常見 Pod 的 restartPolicy 是 Always，由 kubelet 依策略重啟容器，單獨使用 Docker 時則需依實際設定判斷。

## 同樣用 Docker，為什麼 Nginx 還在跑？

```mermaid
flowchart TD
    A["docker run 建立並啟動容器"] --> B{"主程序還在執行嗎？"}
    B -->|"是，例如 Nginx 等待請求"| C["Running"]
    B -->|"否，例如 node -v 已結束"| D["Exited"]
    C --> E["docker ps 看得到"]
    D --> F["加上 -a 才看得到"]
```

這張圖假設沒有使用 `--rm` 或自動重啟策略。即使 Nginx 暫時沒有收到請求，只要主程序仍在等下一個請求，它就會繼續執行。

我在另一個 Linux 練習裡也碰到同樣的現象。當時用 `sh` 啟動 Ubuntu 和 Alpine 容器，在各自的終端機輸入 `exit` 後，`docker ps` 只剩兩個 Nginx 容器。加上 `-a`，才看到 Ubuntu 和 Alpine 都是 `Exited (0)`。

### 實作截圖 1｜找出已停止的 Node 容器

![原始實作，docker ps 與 docker ps -a 的對照](../../attachments/2026-12-17-docker-ps-a-safe.png)

原始畫面經去敏處理，保留指令、Image 與 STATUS 欄位。可看到只有加上 `-a` 後才出現已停止的 Node 容器，並顯示結束碼 0（因畫面寬度換行）。

這裡有個容易忽略的差別。如果用 `docker exec -it 容器名稱 sh` 進入已在執行的 Nginx 容器，輸入 `exit` 通常只會關掉這次加開的 Shell。原本的 Nginx 主程序還在。

## 容器生命週期與實作證據

```mermaid
stateDiagram-v2
    state "Running（執行中）" as Up
    state "Exited（已停止）" as Ex
    [*] --> Up: docker run
    Up --> Ex: docker stop 或主程序結束
    Ex --> Up: docker start
    Ex --> [*]: docker rm
```

### 實作截圖 2｜停止 Nginx

![原始實作，停止 web 容器後的狀態](../../attachments/2026-12-17-docker-stop-safe.png)

用 `docker stop web` 後，執行中的清單不再包含 web，但所有容器清單仍出現該項目，狀態是 Exited (0)。

### 實作截圖 3｜重新啟動 Nginx

![原始實作，重新啟動 web 容器後的狀態](../../attachments/2026-12-17-docker-start-safe.png)

`docker start web` 後顯示 Up 12 seconds，CREATED 卻是 9 minutes ago。原始兩張截圖的容器 ID 相同（已遮蔽），表示重新啟動同一個容器。

### 實作截圖 4｜刪除容器與保留 Image

![原始實作，刪除停止的 Node 容器後查詢映像檔](../../attachments/2026-12-17-docker-rm-safe.png)

實作時使用了容器 ID 移除指定容器，畫面中該 ID 已遮蔽。接著 `docker ps -a` 未列出該容器，而 `docker images` 仍可看到 node:22-slim。

## 跟著做，驗證停止和刪除的差別

以下是可重做的練習。為了方便追蹤，這次替容器取名 `notes-node-check`。請使用尚未被占用的名稱。以下名稱篩選會比對子字串，請先確認沒有其他名稱含 notes-node-check 的容器，並核對 NAMES 欄位是否完全一致。映像檔標籤可能更新，你看到的版本號可能和我的紀錄不同。

### 第一步，找出剛才的容器

```bash
docker run --name notes-node-check node:22-slim node -v
docker ps --filter name=notes-node-check
docker ps -a --filter name=notes-node-check
```

比較兩張清單。第一張通常只剩欄位名稱，第二張應該有一列。先記下 `CONTAINER ID`，再看 `STATUS`。如果顯示 `Exited (0)`，代表主程序以結束碼 0 結束。對查版本這件事來說，再對照輸出有沒有版本號，就能判斷任務是否達成。

### 第二步，重啟同一個容器

```bash
docker start -a notes-node-check
docker ps -a --filter name=notes-node-check
```

預期會再印出版本號，容器又停下來。比對剛才記下的 ID，應該是同一個。

> **同一個 `-a`，用途不同。** `docker ps -a` 會列出所有狀態的容器。`docker start -a` 會把這次啟動的輸出接到目前的終端機。

### 第三步，移除練習容器

確認名稱和 ID 對得上，而且這個練習容器已停止、沒有需要保留的資料，再執行下面三行。

```bash
docker rm notes-node-check
docker ps -a --filter name=notes-node-check
docker image ls node:22-slim
```

這次連第二行也找不到剛才的容器，第三行仍能列出映像檔。刪除容器會移除它自己的可寫層，所以要保留的資料應另外規劃 Volume 或 bind mount。

## 指令速查與 Nginx 服務驗證

| 指令 | 作用 | 驗證 |
|---|---|---|
| `docker pull` | 下載 Image | `docker images` |
| `docker run` | 建立並啟動新容器 | `docker ps -a` |
| `docker stop` | 停止指定容器 | `docker ps -a` |
| `docker start` | 啟動既有容器 | `docker ps` |
| `docker logs` | 查看容器輸出 | 檢查錯誤訊息 |
| `docker rm` | 移除指定的已停止容器 | `docker ps -a` |
| `docker image rm` | 移除指定映像檔 | `docker images` |

原始 Nginx 實作的啟動指令使用 `-p 8080:80`。其中 8080 是主機端 Port，80 是容器端 Port；預設會發布至主機的所有介面，需留意防火牆及雲端轉送設定。若只做本機驗證，現代 Docker Engine 可使用 loopback 位址限制發布範圍。Codespaces 的 Ports 可見性應另外檢查。

驗證服務需要兩層證據，先看容器是否 Up，再確認 HTTP 回應。光是 Up 不代表網站功能正常。若要調整 Port mapping，一般需以新設定建立容器並驗證，先保留重要資料和原設定。

## 結果和預期不同，下一步查什麼？

| 看到的現象 | 下一步 |
| --- | --- |
| `Exited (0)`，但原本想讓網站持續運作 | 核對啟動指令。即使回傳 0，也要確認服務是否應該繼續跑。 |
| `Exited (1)` 或其他非零結束碼 | 執行 `docker logs notes-node-check` 查看輸出，再對照原始指令。查其他容器時換成它的名稱。 |
| `docker ps -a` 也找不到 | 確認當時是否用了 `--rm`、名稱篩選是否正確，以及是否連到同一個 Docker 環境。 |
| 再跑一次出現名稱衝突 | 先用 `docker ps -a` 找出占用名稱的容器。要沿用就用 `start`，要另建就換名字。 |

### 排錯順序

```mermaid
flowchart TD
    A["網站打不開"] --> B{"docker ps 有容器？"}
    B -->|否| C{"docker ps -a 有容器？"}
    C -->|有| D["查看 logs 與退出狀態"]
    C -->|無| E["確認名稱及 Docker 環境"]
    B -->|是| F["檢查 Ports、網址、HTTP 回應"]
```

若連 Docker 指令都報 daemon 無法連線，先確認 Docker 服務、目前 context 與權限。Docker 群組或 daemon 權限很高，僅可依環境管理規範授予。

## 換個情境考自己

如果把第一步改成 `docker run -d --name notes-background node:22-slim node -v`，一分鐘後它還會在 `docker ps` 裡嗎？

**我的判斷是通常看不到。** `-d` 讓容器在背景執行，查版本的工作仍然很快就會完成。可以用 `docker logs notes-background` 確認輸出。如果真的建立了這個練習容器，確認已停止後可用 `docker rm notes-background` 清理。

下次看到空清單，我會先問一句「這個程式本來就該一直跑嗎？」查版本印完就結束，網站卻得持續等待請求。判讀同一個 `Exited`，要先知道當初希望它完成什麼工作。

另外可以練習三道問題。

1. 同一個 Image 開三個容器，刪除其中一個是否會影響其他容器？
2. 為何重建容器後，原本在容器內修改的網站首頁會消失？
3. 假設要把 Nginx 的主機連接埠從 8080 改為 9090，能否直接用 docker start 修改？

> **參考解答**  
> 1. 各有可寫層時不會直接影響，仍須確認是否共用資料或依賴服務。  
> 2. 原來的修改留在被移除的容器可寫層。需要保存的資料應另外掛載。  
> 3. 不能。Port mapping 是建立容器時的設定，先確認資料與設定，以新參數建立及驗證後再替換。

## 延伸閱讀

- [Docker run 與容器啟動選項](https://docs.docker.com/reference/cli/docker/container/run/)
- [Docker ps 的狀態與篩選條件](https://docs.docker.com/reference/cli/docker/container/ls/)
- [Docker start 與輸出連接](https://docs.docker.com/reference/cli/docker/container/start/)
- [Docker 容器的可寫層](https://docs.docker.com/engine/storage/drivers/)

- [Docker 容器架構與執行方式](https://docs.docker.com/engine/containers/run/)
- [Docker Port publishing](https://docs.docker.com/engine/network/port-publishing/)
- [Kubernetes Pod lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)
- [Docker OverlayFS storage driver](https://docs.docker.com/engine/storage/drivers/overlayfs-driver/)
