# A4 文章導覽

A3 首頁維持原來的版型。A4 從 Quartz 過濾後的文章建立導覽，包含 kb、posts 及首頁引用的其他文章。分類索引、標籤、草稿不列入篇數。只展開目前文章所在的分類。

新增文章可在原有 frontmatter 內設定下列欄位。

```yaml
category: Docker
shortTitle: Compose 啟停與資料保存
sidebarTitle: Docker Compose
learningOrder: 10
```

- title 保留完整標題，shortTitle 供首頁顯示，sidebarTitle 供側欄顯示。側欄名稱宜簡短，過長會以省略號顯示。
- 既有文章在 Sidebar.tsx 可覆寫首頁導覽名稱，其餘沿用 quartz/a3/topics.json 的 label、category、rank。新文章未指定側欄名稱時依序採用既有 label、shortTitle、title。
- learningOrder 按數字由小到大排，同序按日期與路徑排。沒有指定順序且無既有 rank 的文章排在已指定者後面。顯示編號由各分類重新從 01 起算。
- 未指定 category 時沿用既有分類或 kb 的下一層路徑，其餘歸入「其他」。沿用現有分類時請保持大小寫一致。

在專案根目錄執行 node quartz/bootstrap-cli.mjs build，確認首頁、分類篇數、目前文章標示與行動選單。沿用原有的發布流程。
