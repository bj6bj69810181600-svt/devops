---
title: yenju的網工班學習部落格
date: 2026-12-16
---
這裡記錄我在網工班的實作過程、遇到的問題和解決方法。這個網站由 GitHub Actions 自動建置，每次把文章 push 到 `main` 分支，就會自動部署到 GitHub Pages。

## 文章

<!-- latest:start -->
- [[dockerfile-and-build-cache|只改一行文章，Docker 為什麼還要跑 17 秒？看懂 Dockerfile 與 Build Cache]]
- [[docker-multi-stage-build|從 1.53 GB 到 105 MB，兩份 Dockerfile 都用了 Multi-stage Build，差在哪？]]
- [[docker-registry-and-image-delivery|Docker Registry 映像檔交付，登出後還能 pull 就算成功了嗎？]]
- [[docker-port-mapping|Nginx 明明在跑，為什麼連不上？從 Docker Port Mapping 追到網站]]
- [[docker-logs-and-exec|離開 Shell，網站怎麼還在？用 Docker Logs 與 Exec 追查 Nginx]]
- [[docker-storage-and-bind-mount|重建容器後，首頁怎麼變回去了？用 Volume 與 Bind Mount 保存資料]]
- [[docker-image-vs-container|Docker 容器跑去哪了？從 docker ps 看懂 Image 與 Container]]
- [[git-upload-workflow|學習歷程：用 Git 把本地檔案上傳到 GitHub]]
- [[git-7-steps-and-glossary|Git 上傳 GitHub 的 7 個步驟與名詞解釋]]
<!-- latest:end -->

## 從這裡開始

- [[posts/index|所有文章]]
