---
title: Github Notes
tags: [github, push, commit]
date: 2026-12-18
---


# GitHub Tips : Account info

我看到你的 GitHub 帳號是 `vanceke`，目前還沒有部落格用的 repo。最順的做法是開一個叫 `vanceke.github.io` 的 repo，網址就會是 `https://vanceke.github.io`。

麻煩你點 [在 GitHub 建立 vanceke.github.io](https://github.com/new?name=vanceke.github.io&visibility=public)，設成 Public，並勾選「Add a README file」，建好後跟我說一聲，我就開始幫你把整個部落格架起來，包含自動部署到 GitHub Pages。

# GitHub Tips : github.dev 版本 

https://github.com/vanceke/my-info-hub

=> https://github.dev/vanceke/my-info-hub

https://github.dev/vanceke/my-info-hub

=> https://github.dev/vanceke/my-info-hub

在 `github.dev` 編輯時會自動暫存（也可以按 `Ctrl+S`），但這只是存在瀏覽器裡；要**真正存回 GitHub 並更新網站**，最後一定要做 **Commit & Push**：

1. 點畫面最左側直排工具列第 3 個**分支圖示（Source Control）**，上面會有藍色數字顯示你改了幾個檔案。
2. 在上方訊息框輸入一行說明（例如 `update files`）。
3. 按下方的藍色按鈕 **Commit & Push**（或上方的勾勾 `✓`）。

等藍色數字消失，就代表全部修改都已經正式存進 GitHub 了。


# GitHub Tips : Edit by dev VSCode

GitHub 一般網頁版沒有直接「重新命名資料夾」的按鈕，最簡單的做法是用線上版 VS Code（`github.dev`）一次改整個資料夾：

1. 到你的 [my-info-hub](https://github.com/vanceke/my-info-hub) 頁面，直接按鍵盤上的句點 `.`（或開 [github.dev 版本](https://github.dev/vanceke/my-info-hub)）。
2. 在左側檔案列表展開 `content`，對 `旅遊` 按右鍵選 **Rename**，改成 `Travel` 後按 Enter。
3. 點左側的 Source Control（分支圖示），輸入一行說明，按 **Commit & Push**，裡面的檔案就會整批搬過去。


# Vance GitHub  `travel` repo stuff

你 merge 之後，到 repo 的 Settings → Pages 選 Deploy from a branch，分支選 `main`、資料夾選 `/ (root)`，網站就會出現在 `https://vanceke.github.io/travel/`。

選 `main` 然後 deploy ，旁邊資料夾維持 `/ (root)`，按 Save 就好。不過 [PR #1](https://github.com/vanceke/travel/pull/1) 還沒 merge，現在的 `main` 裡還沒有網站檔案，所以要先到 PR 頁按「Merge pull request」，網站才會出現。

兩個順序都可以 (main -> deploy or deploy -> main) ，Pages 設好後每次 `main` 有更新都會自動重新部署，大約一兩分鐘後就能在 `https://vanceke.github.io/travel/` 看到。

Pages 請選 `main`，不要選這個分支。等你 merge 完，這個分支就可以刪掉了，GitHub 在 PR 頁面會直接出現「Delete branch」按鈕。

Pages 設好了，PR 上面顯示還有 1 個沒合併，現在只差到 [PR #1](https://github.com/vanceke/travel/pull/1) 按「Merge pull request」，大約一兩分鐘後 `https://vanceke.github.io/travel/` 就會出現網站。merge 完跟我說一聲，我幫你確認網站有沒有正常上線。

「Awaiting approval」只是說還沒有人審核，你自己的 repo 不用等核准，直接合併就可以：

1. 點那個「新增繁體中文靜態旅遊筆記網站」進到 PR 頁面。
2. 往下捲到最底，按綠色的「Merge pull request」，再按「Confirm merge」。
3. 出現「Delete branch」按鈕的話可以順手按掉 `cursor/travel-blog-5544` 分支。

合併完過一兩分鐘打開 `https://vanceke.github.io/travel/` 就能看到網站，到時跟我說一聲，我幫你確認。

For "Try the new pull request Overview page!" :
先按彈出視窗的「Not now」把它關掉，然後在這個頁面一直往下捲到最底。你會看到一個綠色的「Merge pull request」按鈕，按下去，再按「Confirm merge」就完成了。

改行程很容易：每趟旅程的內容都在它自己資料夾的 `trip.json`，直接在 GitHub 網頁上點那個檔案、按鉛筆圖示改字、按 Commit，一兩分鐘後網站就自動更新，不用碰任何 HTML。

三種方式比起來，JSON 最適合你現在這種「表格很多」的行程（時段、交通、價格、住宿）。Markdown 寫長篇心得最舒服，但每日時間表、花費表這類結構化內容比較難統一；HTML 最自由，可是每篇都要自己處理版面，改起來最容易出錯。

唯一要注意的是 JSON 對格式很嚴格，少一個逗號或引號頁面就會顯示錯誤（網站會告訴你是哪個檔）。如果你想寫長篇心得，我也可以幫你改成「行程用 JSON、心得用 Markdown」的混合方式，兩邊的好處都拿到。


# Vance GitHub `my-info-hub` repo stuff

## Grok Bot prompt to create the site:

### 角色與目標
請幫我建立一個部署在 GitHub Pages 上的「個人靜態唯讀資訊庫」專案。我只需要在對應分類資料夾放入 `.md` 筆記檔案並 `git push`，網站就能自動更新目錄並提供親友瀏覽。

### 一、 實體目錄結構（嚴格限制在 2 到 3 層以內）
請依照以下結構建立初始資料夾與範例檔案：
```text
my-info-hub/
├── index.html                  # 主網頁（含密碼驗證與雙欄閱讀介面）
├── assets/
│   ├── style.css               # 簡潔現代的響應式樣式（支援手機與電腦）
│   └── app.js                  # 前端邏輯（密碼驗證、讀取索引、渲染 Markdown、下載按鈕）
├── data/
│   └── index.json              # 由自動化腳本生成的全站文章目錄索引
├── content/                    # 【第一層】內容總目錄
│   ├── 生活/                   # 【第二層】主分類 1
│   │   └── sample-life.md      # 【第三層】實際筆記檔案
│   ├── 旅遊/                   # 【第二層】主分類 2
│   │   └── sample-travel.md
│   ├── 美食/                   # 【第二層】主分類 3
│   │   └── sample-food.md
│   └── 技術/                   # 【第二層】主分類 4（包含 AI / SKILL 等子題）
│       └── sample-ai-skill.md
├── scripts/
│   └── build_index.py          # 掃描 content/ 底下所有 .md 並輸出 data/index.json
└── .github/
    └── workflows/
        └── update-index.yml    # GitHub Actions：每次 push 自動執行 build_index.py 並 commit
```

### 二、 核心功能需求
1. **簡易密碼鎖門檻（前端驗證）**：
   - 開啟網頁時，先顯示全螢幕的「密碼輸入遮罩畫面」，未輸入正確密碼前隱藏所有側邊欄與文章內容。
   - 密碼驗證請使用 SHA-256 雜湊比對（避免原始碼直接暴露明文密碼），並在程式碼註解中標示「如何更改預設密碼（預設請先設為 `1234`）」及產生新 SHA-256 的方式。
   - 驗證通過後將狀態存入 `sessionStorage`，讓親友在同一次瀏覽期間重新整理網頁不用重複輸入密碼。

2. **雙欄式閱讀介面（HTML 對外展示）**：
   - **左側邊欄（約 260px 寬，手機版可收合）**：
     - 頂部放置一個「關鍵字即時搜尋框」，可過濾文章標題與標籤。
     - 下方依主分類（`生活`、`旅遊`、`美食`、`技術`）列出可展開／收合的資料夾樹狀選單，點擊文章標題即可在右側顯示內容。
   - **右側主要內容區**：
     - 使用 CDN 引入 `marked.js`（渲染 Markdown）與 `highlight.js`（程式碼區塊語法高亮）。
     - 若 `.md` 檔案頂部有 YAML Frontmatter（如 `title`、`tags`、`date`），請解析並美化顯示在文章頂部（例如顯示標籤膠囊與更新日期），不要把原始 `---` 區塊直接印出來。

3. **對內下載功能（.md 原始檔取得）**：
   - 在右側文章標題列的右上角，提供一個明顯的「下載 .md 原始檔」按鈕。
   - 點擊後可直接下載該篇 Markdown 原始檔案（保留完整 Frontmatter 與內文），方便我自己或親友備份編輯。

4. **自動化索引腳本與 GitHub Actions**：
   - `scripts/build_index.py`：使用 Python 標準函式庫撰寫（無需額外安裝第三方套件），遞迴掃描 `content/` 目錄（限制深度不超過 3 層），提取每個 `.md` 的檔名、相對路徑、Frontmatter 中的 `title`（若無則取第一個 `# ` 標題或檔名）、`tags` 與 `date`，輸出為格式化的 `data/index.json`。
   - `.github/workflows/update-index.yml`：設定在 `push` 到 `main` 分支（且 `content/**` 有變更）時自動觸發，執行 `python scripts/build_index.py`，若有變更則自動 `git commit` 並 `git push` 更新 `data/index.json`。

### 三、 交付與說明要求
1. 請依序產出上述所有檔案的完整程式碼，不要省略任何片段。
2. 在最後提供一份「GitHub 部署與使用教學」，包含：
   - 如何在 GitHub 建立 Repo 並開啟 **GitHub Pages**。
   - 如何在 Repo 的 `Settings -> Actions -> General` 開啟 **Read and write permissions**（確保 Actions 能自動更新 `index.json`）。
   - 日常新增或修改文章的標準操作流程。
   

##  Grok Bot chat details:

好，我先在我的電腦上把整個 `my-info-hub` 專案做出來並實際測試（索引腳本、密碼、Markdown 渲染），完成後給你完整檔案和部署教學。

先提醒一件事：前端密碼只是「擋一般人」的門檻。GitHub Pages 是公開的，知道網址的人還是能直接打開 `content/` 裡的 `.md` 或 `data/index.json`，免費帳號的 Pages repo 也必須是公開的，所以請不要放真正私密的資料。

檔案正在寫，目前在建資料夾結構和前端程式；接下來會跑索引腳本，並用瀏覽器實測密碼鎖、文章渲染和下載按鈕。

`my-info-hub` 做好了，瀏覽器實測 38 項都通過：輸入 `1234` 可以解鎖、重新整理不用再輸入、搜尋和分類樹都正常、程式碼有上色，下載的 `.md` 也跟原始檔一模一樣（frontmatter 都保留）。完整檔案在下面的壓縮檔裡，總共 12 個，沒有省略任何片段。部署教學我寫在裡面的 `README.md`。

部署只要四步：

1. 在 GitHub 建一個公開 repo（例如 `my-info-hub`），把解壓後的所有檔案上傳。Windows 預設會隱藏 `.github` 和 `.nojekyll`，這兩個也要一起傳。
2. 到 Settings → Pages，選 Deploy from a branch，分支選 `main`，資料夾選 `/ (root)`。
3. 到 Settings → Actions → General，把 Workflow permissions 改成 Read and write permissions。
4. 之後要加文章，就把 `.md` 放進 `content/` 底下的分類資料夾然後 push，Action 會自動更新 `data/index.json`，大約一兩分鐘後網站就會更新。

要換密碼，改 `assets/app.js` 開頭的 `PASSWORD_SHA256` 就好，註解裡有產生新雜湊的指令。還有兩點：markdown 渲染要靠 jsDelivr 這個 CDN；GitHub 上的 Action 我只在本機模擬過，還沒真正跑過。repo 建好後告訴我網址，我可以直接幫你把檔案推上去，順便確認 Action 真的會跑。

要預覽的話，在解壓後的資料夾裡執行 `python -m http.server`，再打開 `http://localhost:8000` 就能看。直接雙擊 `index.html` 會讀不到索引。

--------------------

目前還沒有 GitHub 網址。我只在我的電腦上做好檔案，還沒建 repo，而我這邊的 GitHub 權限也沒辦法幫你新建 repo。

你可以到 [GitHub 新建 repo](https://github.com/new) 開一個公開的 repo，取名 `my-info-hub`，不要勾任何初始檔案。建好後網址會是 `https://github.com/vanceke/my-info-hub`，網站則是 `https://vanceke.github.io/my-info-hub/`。建好跟我說一聲，我就把檔案推上去，順便確認 Action 會正常跑。

----------------------

我先確認一下 `vanceke/my-info-hub` 建好了沒有，還有我這邊看不看得到它。

----------------------

你還沒看到檔案是正常的，因為我還沒推上去：我這邊目前看不到 `vanceke/my-info-hub`。

做法是：先到 [GitHub 新建 repo](https://github.com/new) 建一個公開的 `my-info-hub`（如果還沒建的話），再按上方的卡片，在 GitHub 的頁面把 `my-info-hub` 加進 Cursor 可以存取的 repo 清單，就跟之前加 `travel` 一樣。開好權限後我會收到通知，到時候我會先問你一聲，確認後再把檔案推上去。

----------------------

要我現在把檔案推到 vanceke/my-info-hub 的 main 分支，並確認 Action 有跑起來嗎？

----------------------

已經開始把檔案推到 `main`，推完我會確認 Action 有沒有跑起來，再回報結果和網址。你也可以在[這裡看進度](https://cursor.com/agents/bc-8bfd9433-4939-5519-b884-bf24059bb4b6)。

----------------------
檔案已經推上 `main` 了：[vanceke/my-info-hub](https://github.com/vanceke/my-info-hub)。自動更新索引的 Action 也跑過一次，[執行紀錄](https://github.com/vanceke/my-info-hub/actions/runs/49698050132)顯示成功，大約 10 秒跑完。

還差一步你要自己做：到 [Pages 設定](https://github.com/vanceke/my-info-hub/settings/pages)選 Deploy from a branch，分支選 `main`，資料夾選 `/ (root)`，按 Save。一兩分鐘後就能從 `https://vanceke.github.io/my-info-hub/` 打開，密碼是 `1234`。

Actions 的 Read and write 權限我看不到目前的設定值，但這次執行時 Action 已經拿到寫入權限，因為 workflow 檔案裡有指定，所以照現在這樣就能自動 commit 了。保險起見，你還是可以照 README 去 Settings 開成 Read and write。

----------------------

Pages 開好之後跟我說一聲，我幫你確認網站有沒有正常打開。

For GitHub Pages -- Build and deployment -> Source: "Deploy from a branch": Deploy from a branch :
保持「Deploy from a branch」就好，不用選 GitHub Actions。把選單關掉，下面會出現 Branch 的設定：左邊選 `main`，右邊選 `/ (root)`，然後按 Save。存好之後跟我說，我幫你確認網站有沒有正常打開。

-----------------------

Q: [請問我要怎麼樣把手邊的.md](https://xn--lzry3werbxg8kl61b47u7w8a1ocrvv951b.md/) upload 上去這個 repo my-info-hub ? 透過 github 網路介面新增或是更新都OK?

A:
可以，直接用 GitHub 網頁新增或更新都 OK。網頁上按 Commit 跟 `git push` 效果一樣，Action 會自動更新索引，大約一兩分鐘後網站就會出現新文章。

**上傳手邊的 .md**

1. 在 repo 裡點進要放的分類資料夾，例如 `content/旅遊`。
2. 按右上角 **Add file → Upload files**，把檔案拖進去。
3. 選 **Commit directly to the main branch**，再按 Commit changes。

**直接在網頁上寫或修改**

- 新增：在分類資料夾裡按 **Add file → Create new file**。要開新分類的話，在檔名欄打 `content/新分類/檔名.md`，打到斜線時就會自動建立資料夾。
- 修改：點開那篇 `.md`，按鉛筆圖示編輯，改完再 Commit。

建議每篇開頭都加上 frontmatter，標題、標籤和日期才會漂亮地顯示：

```
---
title: 文章標題
tags: [旅遊, 新加坡]
date: 2026-12-16
---
```

沒加也能用，網站會改抓第一個 `# 標題`，再沒有就用檔名。檔案只要放在 `content/分類/` 這一層就好，再往下的子資料夾會被略過。

-----------------

已經 upload file 了, 如何刪除檔案?

在 GitHub 網頁上點開那個檔案，按右上角的「⋯」選單，選 **Delete file**，再選 Commit directly to the main branch 並按 Commit changes 就好。刪掉後 Action 一樣會自動跑、把它從索引移除，一兩分鐘後網站就看不到了。

要一次刪很多個，例如那四篇範例，網頁版只能一個一個刪。也可以跟我說要刪哪幾個檔案，我幫你一次刪掉。

----------------

你貼的 `github.com/vanceke/my-info-hub` 是放程式碼的 repo 頁面，給親友看的網站在另一個網址：[vanceke.github.io/my-info-hub](https://vanceke.github.io/my-info-hub/)。我剛確認過，網站已經上線、可以正常打開，輸入密碼 `1234` 就能看。

如果打開後看不到你剛上傳的文章，通常是 Action 還在跑，等一兩分鐘再按 Ctrl+F5 重新整理就會出現。

----------------

Q: 我在 \main\content\AI\prompt\Meta_Muse\ folder 下有加入 2 個 .md file , 但在網頁上 https://vanceke.github.io/my-info-hub/ 卻看不到 AI 裡面的 .md 檔案..請協助,

找到原因了：當初規格把資料夾限制在三層（`content/分類/檔案.md`），你的兩個檔案放在 `content/AI/prompt/Meta_Muse/` 底下，多了兩層，所以索引腳本把它們跳過了。網站上「AI」分類有出現，只是裡面 0 篇。

有兩種解法：一是把檔案直接搬到 `content/AI/`，馬上就會出現；二是我改程式，讓它支援更深的子資料夾，左側選單會變成 AI → prompt → Meta_Muse 這樣一層層展開，之後你資料夾想怎麼分都可以。

----------------

開始改程式，讓網站支援多層子資料夾。改好後會直接更新到網站上，你的兩個檔案不用搬。

改好了，[網站](https://vanceke.github.io/my-info-hub/)上已經看得到那兩篇 Meta_Muse 筆記。左側選單現在會依資料夾一層層展開：AI → prompt → Meta_Muse → 兩篇文章。搜尋到的文章也會自動展開所在的資料夾，下載按鈕在多層資料夾和中文檔名下都正常。

之後資料夾想怎麼分都可以，最多支援 10 層。如果還看到舊的畫面，按 Ctrl+F5 重新整理就好。

README 裡原本寫的三層限制也一起更新了。

----------------

網址是直接對應 `.md` 檔案路徑的，最簡單的做法是把檔名改成英文，同時在檔案最上方加上中文 `title`。這樣網址會變英文，網頁標題和左側選單還是會顯示中文。

在 GitHub 網頁版就能直接改：

1. 打開該 `.md` 檔案，點右上角的鉛筆圖示（Edit this file）。
2. 把最上方的檔名欄改成英文，例如 `meta-muse-stock-basic.md` 和 `meta-muse-stock-full.md`。
3. 在檔案最前面加上標題設定（如果原本沒有的話）：

```
---
title: Meta_Muse 提示詞：股市報酬率比較與看盤室（一般版）
---
```

4. 點 **Commit changes** 直接提交到 `main`，等 1～2 分鐘自動更新索引後，新網址（像 `https://vanceke.github.io/my-info-hub/#content/AI/prompt/Meta_Muse/meta-muse-stock-basic.md`）就會生效。

另外提醒一下，對方點開這個網址一樣會先看到密碼畫面，分享時記得一併提供密碼（目前預設是 `1234`）。如果你希望我直接幫你改好檔名推上去，或是想改成更短的網址（例如 `#meta-muse-basic`），跟我說一聲就好。

----------------

線上改 code ==>

GitHub 內建兩種線上編輯方式，不用裝任何軟體：

**1. 改單一檔案（最快）**

- 在 [my-info-hub](https://github.com/vanceke/my-info-hub) 裡點進你要改的檔案，按右上角的鉛筆圖示（Edit this file）。
- 改完內容或檔名後，點右上角綠色的 **Commit changes...**，確認是提交到 `main` 分支，再按 **Commit changes** 就完成。

**2. 一次改多個檔案（瀏覽器版 VS Code）**

- 在 repo 頁面直接按鍵盤上的句點 `.`（或把網址的 `github.com` 改成 `github.dev`），就會打開線上版 VS Code。
- 可以在左側同時改檔名、改好幾個檔案，改完點左側的 Source Control（分支圖示），輸入說明後按 **Commit & Push** 就會推回 `main`。

推上 `main` 之後，只要有改到 `content/` 底下的 `.md` 檔，網站會在 1～2 分鐘內自動重新建立索引並更新。

----------------

GitHub 網頁版沒有獨立的「重新命名」按鈕，要進到編輯畫面改：

1. 點進你要改名的檔案。
2. 點右上角的鉛筆圖示（**Edit this file**）。
3. 編輯畫面的最上方會有一排路徑，最右邊那格就是檔名輸入框（像 `content / AI / prompt / Meta_Muse / [原本的檔名.md]`），直接把裡面的檔名改掉，記得保留 `.md`。
4. 點右上角綠色的 **Commit changes...**，再點 **Commit changes** 提交到 `main` 就完成了。

如果是在 `github.dev`（按 `.` 打開的線上版 VS Code），則是直接在左側檔案樹對檔案按右鍵選 **Rename**，改完再到左側 Source Control 按 **Commit & Push**。

----------------

Q:在每篇開頭都加上 'title','tags','date' , 是透過那一隻程式 parser 顯示的?

這段叫 YAML Frontmatter，專案裡有兩支自己寫的輕量 parser 會各自解析它（都沒有裝外部 YAML 套件）：

1. **`scripts/build_index.py`**（推送到 GitHub 時由 Actions 執行）：用 `split_frontmatter()` 和 `parse_yaml()` 把開頭兩個 `---` 之間的內容拆出來，將 `title`、`tags`、`date` 寫進 `data/index.json`。左側選單顯示的標題和搜尋功能都是讀這份索引；如果沒寫 `title`，它會退回抓內文第一個 `# 標題`，再沒有才用檔名。
2. **`assets/app.js`**（瀏覽器點開文章時執行）：讀取原始 `.md` 後，用 `parseFrontmatter()` 和 `parseYaml()` 先把開頭那段 `--- ... ---` 拆掉，把 `title`、`tags`（畫成標籤膠囊）和 `date` 渲染在文章最上方的標頭區，剩下的內文才交給 `marked.js` 轉成 HTML，所以那幾行設定不會直接出現在文章內文裡。

----------------

Q:[xxx.md] 的格式說明:

直接放純文字上去也能顯示，不過要在 `.md` 裡加上簡單的 Markdown 符號，網站（透過 `marked.js`）才知道哪裡是標題、清單或粗體，幫你自動排版。如果不加符號，文字會全部當成普通段落，而且只按一次換行有時會黏在一起。

平常寫筆記記這幾個最常用的符號就夠用了：

- **標題**：行首加 `# `（大標題）、`## `（中標題）、`### `（小標題），`#` 後面要空一格。
- **分段**：兩段文字中間**空一行**。
- **粗體**：用兩個星號包起來，像 `**重點文字**`。
- **清單**：行首加 `- `（項目圓點）或 `1. `（編號清單）。
- **連結**：`[連結名稱](https://網址)`。
- **引用框**：行首加 `> `，適合放備註或重點提示。
- **程式碼或指令**：單字用反引號 `` `指令` `` 包起來；多行則在上下各加一行三個反引號 ```` ``` ````，網站還會自動語法上色。
- **文章資訊（選填）**：檔案最開頭用 `---` 包住 `title`、`tags`、`date`，就會出現在文章最上方和左側選單。

如果手邊有純文字想放上去但懶得自己加符號，直接貼給我，我幫你轉成排版好的 `.md` 就好。

----------------