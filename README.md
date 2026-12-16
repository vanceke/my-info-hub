# 📚 my-info-hub — 個人靜態唯讀資訊庫

一個部署在 **GitHub Pages** 的私人筆記網站：只要把 `.md` 筆記放進 `content/分類/`，`git push` 之後，GitHub Actions 會自動更新目錄索引，親友輸入密碼就能瀏覽。

- 🔒 開站密碼遮罩（SHA-256 雜湊比對，預設密碼 `1234`）
- 🗂 左側分類樹（分類底下可再分子資料夾）＋ 即時搜尋（標題、標籤）
- 📝 Markdown 渲染（marked.js）＋ 程式碼高亮（highlight.js）＋ Frontmatter 美化
- ⬇ 每篇文章都可「下載 .md 原始檔」
- 📱 手機版側邊欄可收合（☰）
- 🤖 push 後自動重建 `data/index.json`

---

## 目錄結構

~~~text
my-info-hub/
├── index.html                  # 主網頁（密碼驗證＋雙欄閱讀介面）
├── assets/
│   ├── style.css               # 響應式樣式
│   └── app.js                  # 前端邏輯（密碼、索引、Markdown、下載）
├── data/
│   └── index.json              # 文章索引（由腳本自動產生，不用手改）
├── content/
│   ├── 生活/sample-life.md
│   ├── 旅遊/sample-travel.md
│   ├── 美食/sample-food.md
│   └── 技術/sample-ai-skill.md
├── scripts/
│   └── build_index.py          # 掃描 content/ 產生 data/index.json
├── .github/workflows/
│   └── update-index.yml        # push 後自動執行 build_index.py
└── .nojekyll                   # 讓 GitHub Pages 原樣提供檔案（不經 Jekyll 處理）
~~~

---

# GitHub 部署與使用教學

## 1. 建立 Repo

1. 登入 GitHub，右上角 **＋ → New repository**。
2. Repository name 輸入例如 `my-info-hub`。
3. 選 **Public**（免費帳號的 GitHub Pages 需要公開 repo）。
4. 其他選項都不用勾，按 **Create repository**。

## 2. 上傳檔案（擇一）

**方法 A：網頁上傳（不需安裝任何工具）**

1. 解壓縮 `my-info-hub.zip`。
2. 在新 repo 頁面點 **uploading an existing file**，把資料夾 **裡面的所有檔案與資料夾** 拖進去。
3. ⚠ 注意：Windows 檔案總管預設會隱藏 `.github`、`.nojekyll` 這類以「.」開頭的項目，請確認有一起上傳（檔案總管 → 檢視 → 勾選「隱藏的項目」）。若網頁上傳漏掉，可在 GitHub 上用 **Add file → Create new file**，檔名輸入 `.github/workflows/update-index.yml` 再貼上內容。
4. 按 **Commit changes**。

**方法 B：git 指令**

~~~bash
cd my-info-hub
git init
git add .
git commit -m "init: my-info-hub"
git branch -M main
git remote add origin https://github.com/<你的帳號>/my-info-hub.git
git push -u origin main
~~~

## 3. 開啟 GitHub Pages

1. 進入 repo → **Settings → Pages**。
2. **Build and deployment → Source** 選 **Deploy from a branch**。
3. **Branch** 選 `main`，資料夾選 `/ (root)`，按 **Save**。
4. 約 1–2 分鐘後，頁面上方會出現網址，例如：
   `https://<你的帳號>.github.io/my-info-hub/`

## 4. 開啟 Actions 的寫入權限（讓 Actions 能自動更新 index.json）

1. repo → **Settings → Actions → General**。
2. 最下方 **Workflow permissions** 選 **Read and write permissions**。
3. 按 **Save**。
4. （同頁上方 **Actions permissions** 請保持 **Allow all actions and reusable workflows**。）

> 沒開這個權限的話，Actions 會在最後 `git push` 那一步失敗（錯誤訊息類似 `Permission denied` / `403`）。

## 5. 日常新增或修改文章

### 標準流程

1. 在對應分類資料夾新增 `.md` 檔，例如 `content/旅遊/2027-tokyo.md`（檔名建議用英數與 `-`）。
2. 檔案最上方加上 Frontmatter：

   ~~~markdown
   ---
   title: 東京五天四夜行程
   tags: [旅遊, 日本, 自由行]
   date: 2027-03-01
   description: 一句話摘要（可省略）
   ---

   ## 第一天
   內文從這裡開始……
   ~~~

   - `title`：文章標題（沒寫的話會用內文第一個 `# 標題`，再沒有就用檔名）
   - `tags`：標籤，可寫 `[a, b]`、`a, b` 或多行 `- a`
   - `date`：日期，建議 `YYYY-MM-DD`（用來排序，新的在上面）
   - `updated`、`description`：選填
3. **commit + push**（網頁版：在資料夾內 **Add file → Create new file / Upload files** → Commit）。
4. 到 repo 的 **Actions** 分頁，等「Update article index」變成綠色 ✔（約 30 秒）。
5. 再等 Pages 部署完成（約 1 分鐘），重新整理網站就會看到新文章。

- **修改文章**：直接編輯 `.md`（GitHub 網頁上點檔案 → ✏️ 鉛筆圖示 → Commit），流程同上。
- **刪除文章**：刪掉 `.md` 並 commit，索引會自動移除。
- **放圖片**：把圖片放在筆記旁邊（例如 `content/旅遊/images/tokyo.jpg`，子資料夾裡的筆記也一樣），文章裡寫 `![說明](images/tokyo.jpg)`。路徑相對於該篇 `.md`。
- **子資料夾**：分類底下可以再分層，例如 `content/AI/prompt/Meta_Muse/筆記.md`。側邊欄會照 `AI → prompt → Meta_Muse` 展開。分類名稱永遠是 `content/` 的第一層資料夾。
- **連到另一篇筆記**：寫 `[看這篇](../美食/sample-food.md)`，會在網站內開啟。
- 檔案或資料夾名稱以 `.` 或 `_` 開頭會被略過，可用來放草稿（例如 `_draft.md`）。
- 請用 **UTF-8** 編碼存檔（VS Code、Obsidian、GitHub 網頁編輯器預設都是）。

> 💡 不想等 Actions？在自己電腦執行 `python scripts/build_index.py`，連同 `data/index.json` 一起 push 也可以。
> Actions 頁面也能按 **Run workflow** 手動重建索引。

## 6. 新增分類

直接在 `content/` 底下建立新資料夾並放入至少一篇 `.md`，例如 `content/攝影/first.md`，push 後就會自動出現在側邊欄（Git 不會記錄空資料夾，所以裡面一定要有檔案）。

- 想調整側邊欄的分類順序：修改 `scripts/build_index.py` 裡的 `CATEGORY_ORDER = ["生活", "旅遊", "美食", "技術"]`，沒列在裡面的分類會依名稱排在後面。
- 深度上限：從 `content/` 算到檔名最多 10 段（`content/AI/prompt/Meta_Muse/筆記.md` 是 5 段，會被收錄）。再深的檔案不會被收錄，Actions log 會顯示警告。

## 7. 更改密碼

1. 算出新密碼的 SHA-256（擇一）：
   - 瀏覽器按 F12 → Console 貼上：
     ~~~js
     crypto.subtle.digest('SHA-256', new TextEncoder().encode('你的新密碼')).then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')))
     ~~~
   - Linux / Git Bash / WSL：`echo -n '你的新密碼' | sha256sum`
   - Python：`python3 -c "import hashlib; print(hashlib.sha256('你的新密碼'.encode()).hexdigest())"`
   - Windows PowerShell：
     ~~~powershell
     $s=[Security.Cryptography.SHA256]::Create(); ($s.ComputeHash([Text.Encoding]::UTF8.GetBytes('你的新密碼')) | ForEach-Object { $_.ToString('x2') }) -join ''
     ~~~
2. 打開 `assets/app.js`，把 `PASSWORD_SHA256` 換成新的 64 字元雜湊，commit + push。
3. 網站名稱也在同一處修改：`SITE_TITLE`。

（`1234` 的雜湊是 `03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4`。）

登入狀態存在 `sessionStorage`：同一個分頁重新整理不用再輸入；關掉分頁／瀏覽器或開新分頁就要重新輸入。側邊欄下方的「🔒 鎖定」可立即登出。

## 8. ⚠ 安全性說明（請務必閱讀）

- 這個密碼只是 **前端軟性門檻**，用來擋一般路過的人，**不是真正的加密或權限控管**。
- GitHub Pages 網站與免費方案的 repo 都是 **公開** 的：任何人都能在 GitHub 上看到 repo 內容，知道網址的人也能直接開啟 `content/…/*.md` 或 `data/index.json`，懂技術的人也能看懂 JS 繞過密碼畫面。
- SHA-256 雜湊對 `1234` 這種短密碼可被快速猜出，請至少換成較長的密碼。
- **請勿放入真正私密的資料**：帳號密碼、身分證字號、病歷、地址電話、公司內部資料等。
- 網頁有 `noindex` 標籤請搜尋引擎不要收錄，但這只是禮貌性要求，不是保護措施。

## 本機預覽

直接雙擊 `index.html` 會因瀏覽器安全限制讀不到索引，請在專案資料夾執行：

~~~bash
python -m http.server 8000
~~~

然後開啟 <http://localhost:8000/>。

## 技術說明

| 項目 | 說明 |
| --- | --- |
| Markdown | [marked.js](https://marked.js.org/) v12.0.2（jsDelivr CDN） |
| 程式碼高亮 | [highlight.js](https://highlightjs.org/) v11.9.0（jsDelivr CDN） |
| Frontmatter | 前端與 Python 腳本各自內建簡易 YAML 解析（純量、`[a, b]`、`- item`） |
| 索引腳本 | Python 3 標準函式庫，不需安裝套件；輸出不含時間戳記，內容沒變就不會產生 commit |
| Actions | 只在 `content/**` 或 `scripts/build_index.py` 變更時執行；只 commit `data/index.json`，不會無限循環 |
