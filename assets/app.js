/* =========================================================
 * my-info-hub 前端邏輯
 *  - 密碼驗證（SHA-256 雜湊比對 + sessionStorage）
 *  - 讀取 data/index.json 產生左側分類樹與即時搜尋
 *  - 讀取 .md、解析 YAML Frontmatter、以 marked.js 渲染、highlight.js 高亮
 *  - 「下載 .md 原始檔」按鈕
 * ========================================================= */
(function () {
  'use strict';

  /* =======================================================
   * 【網站設定】網站名稱（同時會顯示在密碼畫面、側邊欄、頁尾）
   * ======================================================= */
  var SITE_TITLE = '我的資訊庫';

  /* =======================================================
   * 【密碼設定】—— 如何更改網站密碼
   *
   * 下方 PASSWORD_SHA256 存的是「密碼的 SHA-256 雜湊值」（64 個小寫 16 進位字元），
   * 原始碼裡不會出現明文密碼。目前的值是已經設定好的網站密碼雜湊。
   *
   * 更改步驟：
   *   1. 用以下任一種方式，算出「新密碼」的 SHA-256：
   *
   *      (a) 瀏覽器（任何網頁按 F12 → Console 分頁）貼上後按 Enter：
   *          crypto.subtle.digest('SHA-256', new TextEncoder().encode('你的新密碼'))
   *            .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')))
   *
   *      (b) Linux / WSL / Git Bash 終端機（注意要加 -n，否則會把換行也算進去）：
   *          echo -n '你的新密碼' | sha256sum
   *          （macOS 請用：echo -n '你的新密碼' | shasum -a 256）
   *
   *      (c) Python：
   *          python3 -c "import hashlib; print(hashlib.sha256('你的新密碼'.encode('utf-8')).hexdigest())"
   *
   *      (d) Windows PowerShell：
   *          $s=[Security.Cryptography.SHA256]::Create(); ($s.ComputeHash([Text.Encoding]::UTF8.GetBytes('你的新密碼')) | ForEach-Object { $_.ToString('x2') }) -join ''
   *
   *   2. 把下面 PASSWORD_SHA256 的值換成新算出來的 64 字元雜湊，存檔後 commit + push。
   *   3. 因為 sessionStorage 裡存的是雜湊值，換密碼後已登入的人重新整理也會被要求輸入新密碼。
   *
   * ⚠ 重要：這只是「前端軟性門檻」，用來擋住一般路過的人，並不是真正的安全機制。
   *   GitHub Pages 網站與（免費方案的）repo 都是公開的，懂技術的人仍可直接開啟
   *   content/ 底下的 .md 或 data/index.json。請勿放置真正機密的資料（帳密、證件、病歷…）。
   * ======================================================= */
  var PASSWORD_SHA256 = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';
  var AUTH_KEY = 'myInfoHub.auth';

  var INDEX_URL = 'data/index.json';

  /* marked 12 的 GFM 刪除線規則是 ~~? ，單一個 ~ 也會配對。
   * 中文範圍（5~10、0~100、10%~20%）會被吃成 <del>。只保留 ~~刪除線~~。 */
  if (window.marked && typeof window.marked.use === 'function') {
    window.marked.use({
      tokenizer: {
        del: function (src) {
          var cap = /^(~~)(?=[^\s~])([\s\S]*?[^\s~])~~(?=[^~]|$)/.exec(src);
          if (cap) {
            return {
              type: 'del',
              raw: cap[0],
              text: cap[2],
              tokens: this.lexer.inlineTokens(cap[2])
            };
          }
          // 回傳 undefined，不要回傳 false：marked 會把 false 當成「改回預設規則」，
          // 而預設規則會把單一個 ~ 也配成刪除線。
        }
      }
    });
  }

  /* ---------- 小工具 ---------- */
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /** 每一段路徑各自編碼，中文資料夾 / 檔名才能正確讀取 */
  function encodePath(p) { return p.split('/').map(encodeURIComponent).join('/'); }

  var state = {
    articles: [],
    categories: [],
    current: null,      // 目前顯示的文章 path
    rawBytes: null,     // 目前文章的原始檔位元組（供下載用，完整保留）
    collapsed: {}       // false＝使用者展開；未設定或 true＝收合。預設全部收合。
  };

  /* =======================================================
   * 1. 密碼驗證
   * ======================================================= */
  function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(new Error('NO_SUBTLE'));
    }
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) {
        return x.toString(16).padStart(2, '0');
      }).join('');
    });
  }

  function isAuthed() {
    try { return sessionStorage.getItem(AUTH_KEY) === PASSWORD_SHA256; } catch (e) { return false; }
  }

  function initLock() {
    var form = $('#lockForm');
    var input = $('#password');
    var err = $('#lockError');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      err.textContent = '';
      sha256Hex(input.value).then(function (hex) {
        if (hex === PASSWORD_SHA256) {
          try { sessionStorage.setItem(AUTH_KEY, PASSWORD_SHA256); } catch (e) { /* 無痕模式等情況忽略 */ }
          input.value = '';
          unlock();
        } else {
          err.textContent = '密碼錯誤，請再試一次';
          form.classList.remove('shake');
          void form.offsetWidth; // 重新觸發動畫
          form.classList.add('shake');
          input.select();
        }
      }).catch(function () {
        err.textContent = '此瀏覽器無法驗證密碼，請改用 https 網址或較新的瀏覽器開啟';
      });
    });
  }

  function lock() {
    try { sessionStorage.removeItem(AUTH_KEY); } catch (e) { /* ignore */ }
    $('#app').hidden = true;
    $('#article').innerHTML = '';
    $('#lock').hidden = false;
    $('#password').focus();
  }

  var started = false;
  function unlock() {
    $('#lock').hidden = true;
    $('#app').hidden = false;
    if (!started) { started = true; startApp(); }
    else { route(); }
  }

  /* =======================================================
   * 2. Frontmatter 解析（簡易 YAML：純量、[a, b] 行內陣列、- item 清單）
   * ======================================================= */
  function unquote(s) {
    s = String(s).trim();
    if (s.length >= 2 && ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === "'" && s[s.length - 1] === "'"))) {
      return s.slice(1, -1);
    }
    return s;
  }
  function parseValue(v) {
    v = v.trim();
    if (v.charAt(0) === '[' && v.charAt(v.length - 1) === ']') {
      return v.slice(1, -1).split(',').map(unquote).filter(function (x) { return x !== ''; });
    }
    return unquote(v);
  }
  function parseYaml(src) {
    var out = {};
    var lastKey = null;
    src.split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t || t.charAt(0) === '#') return;
      var li = line.match(/^\s*-\s+(.*)$/);
      if (li && lastKey) {
        if (!Array.isArray(out[lastKey])) out[lastKey] = [];
        out[lastKey].push(unquote(li[1]));
        return;
      }
      var kv = line.match(/^([^\s:#][^:]*?)\s*:\s*(.*)$/);
      if (kv) {
        lastKey = kv[1].trim();
        out[lastKey] = parseValue(kv[2]);
      }
    });
    return out;
  }
  function parseFrontmatter(text) {
    text = text.replace(/^\uFEFF/, '');
    var m = text.match(/^---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/);
    if (!m) return { data: {}, body: text };
    return { data: parseYaml(m[1] || ''), body: text.slice(m[0].length) };
  }
  function normTags(t) {
    if (Array.isArray(t)) return t.map(String).map(function (s) { return s.trim(); }).filter(Boolean);
    if (typeof t === 'string' && t.trim()) return t.split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
    return [];
  }

  /* =======================================================
   * 3. 讀取索引 + 側邊欄樹狀選單 + 搜尋
   * ======================================================= */
  function startApp() {
    $all('.site-title').forEach(function (el) { el.textContent = SITE_TITLE; });
    document.title = SITE_TITLE;

    $('#search').addEventListener('input', function () { renderTree(); });
    $('#search').addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { this.value = ''; renderTree(); }
    });
    document.addEventListener('keydown', function (ev) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (ev.key === '/' && !/INPUT|TEXTAREA/.test(tag) && !$('#app').hidden) {
        ev.preventDefault(); openSidebar(); $('#search').focus();
      }
    });
    $('#menuBtn').addEventListener('click', function () {
      $('#sidebar').classList.contains('open') ? closeSidebar() : openSidebar();
    });
    $('#backdrop').addEventListener('click', closeSidebar);
    $('#logoutBtn').addEventListener('click', lock);
    $('#article').addEventListener('click', function (ev) {
      var tag = ev.target.closest('.tag');
      if (tag) {
        ev.preventDefault();
        $('#search').value = tag.getAttribute('data-tag');
        renderTree();
        openSidebar();
        return;
      }
      if (ev.target.closest('#downloadBtn')) downloadCurrent();
    });
    window.addEventListener('hashchange', route);

    setStatus('正在載入目錄…');
    fetch(INDEX_URL, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      state.articles = (data.articles || []).map(function (a) {
        a.tags = normTags(a.tags);
        return a;
      });
      state.categories = data.categories && data.categories.length
        ? data.categories
        : uniqueCategories(state.articles);
      $('#countInfo').textContent = '共 ' + state.articles.length + ' 篇';
      renderTree();
      route();
    }).catch(function (e) {
      setStatus('無法載入文章目錄（' + esc(e.message) + '）。若是直接雙擊 index.html 開啟，請改用網址或本機伺服器（python -m http.server）瀏覽。', true);
    });
  }

  function uniqueCategories(list) {
    var seen = {}, out = [];
    list.forEach(function (a) { if (!seen[a.category]) { seen[a.category] = 1; out.push({ name: a.category }); } });
    return out;
  }

  function matches(a, q) {
    if (!q) return true;
    var hay = [a.title, a.file].concat(a.tags || []).join(' ').toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    q.split(/\s+/).filter(Boolean).forEach(function (w) {
      var re = new RegExp('(' + esc(w).replace(/[.*+?^$\{}()|[\]\\]/g, '\\$&') + ')', 'ig');
      safe = safe.replace(re, '<mark>$1</mark>');
    });
    return safe;
  }

  function sortedNames(obj) {
    return Object.keys(obj).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
  }

  /** 依 folders 組成樹。articles 沿用索引順序（分類 → 日期新到舊 → 標題）。 */
  function groupByFolder(items) {
    var root = { articles: [], children: {} };
    items.forEach(function (a) {
      var folders = Array.isArray(a.folders) ? a.folders : [];
      var node = root;
      folders.forEach(function (name) {
        if (!node.children[name]) node.children[name] = { articles: [], children: {} };
        node = node.children[name];
      });
      node.articles.push(a);
    });
    return root;
  }

  function subtreeCount(node) {
    var n = node.articles.length;
    Object.keys(node.children).forEach(function (k) { n += subtreeCount(node.children[k]); });
    return n;
  }

  function folderKey(catName, folders) {
    return folders.length ? catName + '/' + folders.join('/') : catName;
  }

  function makeBranch(className, attr, key, label, count, q) {
    var det = document.createElement('details');
    det.className = className;
    det.setAttribute(attr, key);
    var sum = document.createElement('summary');
    var countClass = className === 'cat' ? 'cat-count' : 'folder-count';
    sum.innerHTML = '<span class="chev">▶</span><span aria-hidden="true">📁</span>' +
      '<span class="node-label">' + esc(label) + '</span><span class="' + countClass + '">' + count + '</span>';
    det.appendChild(sum);
    // 點擊當下 open 還沒翻轉。搜尋中的暫時展開不寫進收合狀態。
    sum.addEventListener('click', function () {
      if (state.rendering || $('#search').value.trim()) return;
      state.collapsed[key] = det.open;
    });
    det.addEventListener('toggle', function () {
      // 重建樹時拆掉舊節點也會冒出 toggle；那不是使用者點擊。
      if (state.rendering || !det.isConnected) return;
      if (!$('#search').value.trim()) state.collapsed[key] = !det.open;
    });
    // 搜尋時展開有結果的分類／子資料夾；否則只維持使用者手動展開的項目。
    det.open = q ? true : state.collapsed[key] === false;
    return det;
  }

  function appendArticles(container, articles, q) {
    if (!articles.length) return;
    var ul = document.createElement('ul');
    articles.forEach(function (a) {
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.href = '#' + encodePath(a.path);
      link.setAttribute('data-path', a.path);
      link.innerHTML = highlight(a.title, q);
      link.title = a.title + (a.tags.length ? '\n#' + a.tags.join(' #') : '');
      if (a.path === state.current) link.className = 'active';
      li.appendChild(link);
      ul.appendChild(li);
    });
    container.appendChild(ul);
  }

  function appendFolders(container, node, catName, folders, q) {
    appendArticles(container, node.articles, q);
    sortedNames(node.children).forEach(function (name) {
      var child = node.children[name];
      var childFolders = folders.concat([name]);
      var key = folderKey(catName, childFolders);
      var det = makeBranch('folder', 'data-folder', key, name, subtreeCount(child), q);
      var body = document.createElement('div');
      body.className = 'tree-children';
      appendFolders(body, child, catName, childFolders, q);
      det.appendChild(body);
      container.appendChild(det);
    });
  }

  function renderTree() {
    var q = $('#search').value.trim().toLowerCase();
    var tree = $('#tree');
    state.rendering = true;
    tree.innerHTML = '';
    var shown = 0;

    state.categories.forEach(function (cat) {
      var items = state.articles.filter(function (a) { return a.category === cat.name && matches(a, q); });
      if (q && !items.length) return;
      shown += items.length;

      var det = makeBranch('cat', 'data-cat', cat.name, cat.name, items.length, q);
      var body = document.createElement('div');
      body.className = 'tree-children';
      if (!items.length) {
        var ul = document.createElement('ul');
        var empty = document.createElement('li');
        empty.className = 'tree-empty';
        empty.textContent = '（尚無文章）';
        ul.appendChild(empty);
        body.appendChild(ul);
      } else {
        appendFolders(body, groupByFolder(items), cat.name, [], q);
      }
      det.appendChild(body);
      tree.appendChild(det);
    });

    if (q && !shown) {
      tree.innerHTML = '<p class="tree-empty">找不到符合「' + esc(q) + '」的文章</p>';
    }
    state.rendering = false;
  }

  function markActive() {
    $all('#tree a[data-path]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-path') === state.current);
    });
  }

  function openSidebar() {
    $('#sidebar').classList.add('open');
    $('#backdrop').hidden = !window.matchMedia('(max-width: 860px)').matches;
    $('#menuBtn').setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#backdrop').hidden = true;
    $('#menuBtn').setAttribute('aria-expanded', 'false');
  }

  /* =======================================================
   * 4. 路由：網址 #content/分類/檔名.md 可直接分享到某篇文章
   * ======================================================= */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var path = '';
    try { path = decodeURIComponent(h); } catch (e) { path = h; }
    if (!path) { showWelcome(); return; }
    openArticle(path);
  }

  function setStatus(msg, isError) {
    $('#article').innerHTML = '<p class="status' + (isError ? ' error' : '') + '">' + msg + '</p>';
  }

  function showWelcome() {
    state.current = null;
    state.rawBytes = null;
    markActive();
    document.title = SITE_TITLE;
    var cards = state.categories.map(function (c) {
      var n = state.articles.filter(function (a) { return a.category === c.name; }).length;
      return '<a class="stat-card" href="#" data-cat="' + esc(c.name) + '"><div class="num">' + n +
        '</div><div class="label">📁 ' + esc(c.name) + '</div></a>';
    }).join('');
    var recent = state.articles.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    }).slice(0, 8).map(function (a) {
      return '<li><span><span class="cat-label">' + esc(a.category) + '</span><a href="#' +
        encodePath(a.path) + '">' + esc(a.title) + '</a></span><span class="date">' +
        esc(a.date || '') + '</span></li>';
    }).join('');
    $('#article').innerHTML =
      '<div class="welcome"><h1>' + esc(SITE_TITLE) + '</h1>' +
      '<p class="lead">共 ' + state.articles.length + ' 篇筆記。點選左側目錄瀏覽，或用搜尋框依標題、標籤尋找。</p>' +
      '<div class="stat-grid">' + cards + '</div>' +
      (recent ? '<section class="recent"><h2>最近更新</h2><ul>' + recent + '</ul></section>' : '') +
      '</div>';
    $all('.stat-card').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        var name = el.getAttribute('data-cat');
        state.collapsed[name] = false;
        $('#search').value = '';
        renderTree();
        openSidebar();
        var target = $all('#tree .cat').filter(function (d) { return d.getAttribute('data-cat') === name; })[0];
        if (target) target.scrollIntoView({ block: 'nearest' });
      });
    });
  }

  /* =======================================================
   * 5. 讀取並渲染文章
   * ======================================================= */
  function isRelativeUrl(u) {
    return u && !/^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(u);
  }

  /** 相對於筆記所在資料夾解析路徑，每一段（含中文）各自編碼。 */
  function resolveRelative(baseDir, rel) {
    var cut = rel.length;
    var q = rel.indexOf('?');
    var h = rel.indexOf('#');
    if (q !== -1) cut = q;
    if (h !== -1 && h < cut) cut = h;
    var suffix = rel.slice(cut);
    var stack = [];
    (baseDir + rel.slice(0, cut)).split('/').forEach(function (p) {
      var seg = p;
      try { seg = decodeURIComponent(p); } catch (e) { /* keep */ }
      if (seg === '..') { if (stack.length) stack.pop(); }
      else if (seg && seg !== '.') stack.push(seg);
    });
    return encodePath(stack.join('/')) + suffix;
  }

  function findMeta(path) {
    for (var i = 0; i < state.articles.length; i++) {
      if (state.articles[i].path === path) return state.articles[i];
    }
    return null;
  }

  function openArticle(path) {
    var meta = findMeta(path);
    if (!meta) { setStatus('找不到這篇文章：' + esc(path) + '（可能已被移除或改名）', true); return; }

    state.current = path;
    state.rawBytes = null;
    markActive();
    closeSidebar();
    setStatus('載入中…');

    fetch(encodePath(path), { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.arrayBuffer();
    }).then(function (buf) {
      if (state.current !== path) return; // 使用者已切換到別篇
      state.rawBytes = buf;
      var text = new TextDecoder('utf-8').decode(buf);
      renderArticle(meta, text);
    }).catch(function (e) {
      if (state.current === path) setStatus('文章載入失敗（' + esc(e.message) + '）', true);
    });
  }

  function renderArticle(meta, text) {
    var fm = parseFrontmatter(text);
    var d = fm.data;
    var body = fm.body;
    var title = d.title || meta.title || meta.file;
    var tags = normTags(d.tags).length ? normTags(d.tags) : (meta.tags || []);
    var date = d.date || meta.date || '';
    var updated = d.updated || '';
    var desc = d.description || d.summary || '';

    // 內文第一個 # 標題若與文章標題相同，就不要重複顯示
    body = body.replace(/^\s*#[ \t]+(.+?)[ \t]*#*[ \t]*(\r?\n|$)/, function (m, t) {
      return t.trim() === String(title).trim() ? '' : m;
    });

    var html;
    if (window.marked && typeof window.marked.parse === 'function') {
      html = window.marked.parse(body, { gfm: true, breaks: false });
    } else {
      html = '<p class="status error">Markdown 套件載入失敗，以下顯示原始內容：</p><pre>' + esc(body) + '</pre>';
    }

    var metaHtml = '';
    if (date) metaHtml += '<span title="日期">📅 ' + esc(date) + '</span>';
    if (updated) metaHtml += '<span title="最後更新">✏️ 更新於 ' + esc(updated) + '</span>';
    if (tags.length) {
      metaHtml += '<span class="tags">' + tags.map(function (t) {
        return '<a href="#" class="tag" data-tag="' + esc(t) + '" title="搜尋此標籤"># ' + esc(t) + '</a>';
      }).join('') + '</span>';
    }

    var place = [meta.category].concat(Array.isArray(meta.folders) ? meta.folders : [], [meta.file]);
    $('#article').innerHTML =
      '<header class="article-header">' +
        '<div class="article-crumb">📁 ' + place.map(esc).join(' / ') + '</div>' +
        '<div class="article-titlebar">' +
          '<h1 class="article-title">' + esc(title) + '</h1>' +
          '<button id="downloadBtn" class="btn btn-outline download-btn" type="button" title="下載含 Frontmatter 的完整 Markdown 原始檔">⬇ 下載 .md 原始檔</button>' +
        '</div>' +
        (metaHtml ? '<div class="article-meta">' + metaHtml + '</div>' : '') +
        (desc ? '<p class="article-desc">' + esc(desc) + '</p>' : '') +
      '</header>' +
      '<div class="markdown-body">' + html + '</div>';

    var container = $('#article .markdown-body');
    var baseDir = meta.path.split('/').slice(0, -1).join('/') + '/';

    // 相對路徑的圖片／連結，改成相對於 .md 檔所在資料夾
    $all('img', container).forEach(function (img) {
      var src = img.getAttribute('src');
      if (isRelativeUrl(src)) img.setAttribute('src', resolveRelative(baseDir, src));
      img.setAttribute('loading', 'lazy');
    });
    $all('a[href]', container).forEach(function (a) {
      var href = a.getAttribute('href');
      if (/\.md(#.*)?$/i.test(href) && isRelativeUrl(href)) {
        // 連到其他 .md 筆記 → 在本站內開啟（每一段路徑各自編碼）
        a.setAttribute('href', '#' + resolveRelative(baseDir, href.replace(/#.*$/, '')));
      } else if (isRelativeUrl(href)) {
        a.setAttribute('href', resolveRelative(baseDir, href));
      } else if (/^https?:/i.test(href)) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    });

    // 程式碼高亮
    if (window.hljs) {
      $all('pre code', container).forEach(function (el) { window.hljs.highlightElement(el); });
    }

    document.title = title + ' · ' + SITE_TITLE;
    window.scrollTo(0, 0);
  }

  /* =======================================================
   * 6. 下載 .md 原始檔（原封不動，含 Frontmatter）
   * ======================================================= */
  function downloadCurrent() {
    var meta = findMeta(state.current);
    if (!meta || !state.rawBytes) return;
    var blob = new Blob([state.rawBytes], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = meta.file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  /* =======================================================
   * 啟動
   * ======================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    $all('.site-title').forEach(function (el) { el.textContent = SITE_TITLE; });
    initLock();
    if (isAuthed()) unlock();
    else $('#password').focus();
  });
})();
