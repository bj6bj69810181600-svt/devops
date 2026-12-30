---
title: Docker
date: 2026-12-30
tags:
  - devops/container
draft: false
---
## 核心觀念

- [[docker-image-vs-container|Docker 容器跑去哪了？從 docker ps 看懂 Image 與 Container]]
- [[docker-port-mapping|Nginx 明明在跑，為什麼連不上？從 Docker Port Mapping 追到網站]]
- [[docker-logs-and-exec|離開 Shell，網站怎麼還在？用 Docker Logs 與 Exec 追查 Nginx]]
- [[docker-storage-and-bind-mount|重建容器後，首頁怎麼變回去了？用 Volume 與 Bind Mount 保存資料]]

## 映像檔建置與交付

- [[dockerfile-and-build-cache|只改一行文章，Docker 為什麼還要跑 17 秒？看懂 Dockerfile 與 Build Cache]]
- [[docker-multi-stage-build|從 1.53 GB 到 105 MB，兩份 Dockerfile 都用了 Multi-stage Build，差在哪？]]
- [[docker-registry-and-image-delivery|Docker Registry 映像檔交付，登出後還能 pull 就算成功了嗎？]]
