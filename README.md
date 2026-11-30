# MOTORBASE

**USED CAR MANAGEMENT SYSTEM** — Your Inventory. Your Stories. Your Business.

讓中古車商用最簡單的方式管理車輛、發布文章，掌握網站流量。
這是一套提供中古車商使用的簡易網站後台（作品集專案，無後端 API，資料存在瀏覽器 localStorage）。

## 技術

- React 18 + Vite 6
- Tailwind CSS v4
- React Router（HashRouter，支援 GitHub Pages）
- Recharts（流量圖表）
- dnd-kit（車輛排序、照片拖曳排序）
- Tiptap（文章富文字編輯器）
- lucide-react（圖示）

## 功能

| 頁面 | 功能 |
| --- | --- |
| 登入 | 簡約登入頁，示範帳號已預填，任意帳密可登入 |
| Dashboard | 網站總瀏覽、本月瀏覽（較上月同期）、車輛總數、文章總數、7/30/90 天流量趨勢圖、熱門車輛 TOP 5、最近新增車輛 |
| 車輛管理 | 列表（照片、名稱、年份、售價、里程、瀏覽、狀態）、搜尋品牌/型號、狀態篩選、售價排序、批次變更狀態、刪除確認、拖曳調整前台順序、匯出 CSV |
| 新增 / 編輯車輛 | 完整欄位與驗證、多張照片上傳（自動壓縮）、照片拖曳排序與設定封面、**即時前台預覽**（桌機/手機） |
| 文章管理 | 列表、搜尋、狀態/分類篩選、草稿/已發布、瀏覽次數、刪除確認 |
| 新增 / 編輯文章 | Tiptap 編輯器（標題、粗斜體、清單、引言、連結、插入圖片）、封面、摘要、Slug、**Google 搜尋結果 SEO 預覽**（桌機/手機、長度提示） |
| 基本設定 | 車行名稱、Logo、電話、LINE、地址、Facebook / Instagram、網站網址、前台頁尾預覽、重置示範資料 |

## 車輛狀態

| 狀態 | 前台 |
| --- | --- |
| 上架 | 正常顯示，開放詢問 |
| 已預訂 | 顯示，照片標示「已預訂」 |
| 已售出 | 顯示 SOLD 標示、售價劃線、隱藏詢問按鈕（作為成交實績） |
| 下架 | 不顯示 |

## 開發

```bash
npm install
npm run dev
```

## 部署到 GitHub Pages

使用 GitHub Actions 自動部署（[.github/workflows/deploy.yml](.github/workflows/deploy.yml)）：

1. 到 GitHub repo → **Settings → Pages**，Source 選 **GitHub Actions**（只需設定一次）
2. push 到 `main` 分支，Actions 會自動 `npm ci` → `npm run build` → 部署 `dist`
3. 也可以到 **Actions** 頁面手動執行（workflow_dispatch）

`vite.config.js` 使用 `base: './'`，搭配 HashRouter，部署在任何子路徑都能正常運作。

## 資料說明

- 所有資料存在瀏覽器 localStorage（`motorbase:data:v2`），重新整理不會消失。
- 上傳的照片會先在前端壓縮（最長邊 1280px、JPEG），以免超過 localStorage 約 5MB 的容量。
- 流量數據以日期為亂數種子模擬產生，每天固定不跳動。
- 「基本設定 → 重置示範資料」可恢復初始狀態。

## 圖片來源

車輛與文章照片來自 [Unsplash](https://unsplash.com)，依 [Unsplash License](https://unsplash.com/license) 免費使用，已下載至 `public/images/`。
