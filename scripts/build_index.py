#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_index.py —— 掃描 content/ 底下所有 .md 筆記，產生 data/index.json

* 只使用 Python 標準函式庫，不需要 pip install 任何套件。
* 不論從哪個目錄執行，都會以 repo 根目錄為基準：
      python scripts/build_index.py
* 目錄深度上限（以 content/ 為第 1 段，含檔名最多 MAX_DEPTH 段）：
      content/分類/子資料夾/…/筆記.md
  分類永遠是 content/ 底下的第一層資料夾；再裡面的資料夾記在 folders。
  超過上限的資料夾不會被收錄，並在畫面上顯示警告。
* 每篇文章擷取：檔名、相對路徑、分類、folders、title、tags、date、description
    - title：Frontmatter 的 title → 內文第一個「# 標題」→ 檔名（去掉 .md）
    - tags ：支援 [a, b]、「- a」多行清單、或「a, b」字串
    - folders：分類內的子資料夾路徑，例如 ["prompt", "Meta_Muse"]；直接放在分類下則為 []
* 輸出內容不含時間戳記，所以筆記沒有變動時 index.json 也不會變動，
  GitHub Actions 就不會產生多餘的 commit。
"""

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
OUTPUT_FILE = ROOT / "data" / "index.json"

MAX_DEPTH = 10  # 從 content/ 算到檔名，最多 10 段（含 content 與檔名）
CATEGORY_ORDER = ["生活", "旅遊", "美食", "技術"]  # 側邊欄顯示順序，其餘分類依名稱排在後面
UNCATEGORIZED = "未分類"  # 直接放在 content/ 底下的 .md

FRONTMATTER_RE = re.compile(r"^---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)")
H1_RE = re.compile(r"^#[ \t]+(.+?)[ \t]*#*[ \t]*$")
FENCE_RE = re.compile(r"^\s*(\x60{3,}|~{3,})")


def unquote(s):
    s = str(s).strip()
    if len(s) >= 2 and s[0] == s[-1] and s[0] in ("'", '"'):
        return s[1:-1]
    return s


def parse_value(v):
    v = v.strip()
    if v.startswith("[") and v.endswith("]"):
        return [x for x in (unquote(i) for i in v[1:-1].split(",")) if x]
    return unquote(v)


def parse_yaml(src):
    """極簡 YAML：key: value、key: [a, b]、以及 key: 換行後的 - item 清單。"""
    data = {}
    last_key = None
    for line in src.splitlines():
        t = line.strip()
        if not t or t.startswith("#"):
            continue
        m = re.match(r"^\s*-\s+(.*)$", line)
        if m and last_key:
            if not isinstance(data.get(last_key), list):
                data[last_key] = []
            data[last_key].append(unquote(m.group(1)))
            continue
        m = re.match(r"^([^\s:#][^:]*?)\s*:\s*(.*)$", line)
        if m:
            last_key = m.group(1).strip()
            data[last_key] = parse_value(m.group(2))
    return data


def split_frontmatter(text):
    m = FRONTMATTER_RE.match(text)
    if not m:
        return {}, text
    return parse_yaml(m.group(1) or ""), text[m.end():]


def first_h1(body):
    in_fence = False
    for line in body.splitlines():
        if FENCE_RE.match(line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = H1_RE.match(line)
        if m:
            return m.group(1).strip()
    return ""


def norm_tags(value):
    if isinstance(value, list):
        return [str(t).strip() for t in value if str(t).strip()]
    if isinstance(value, str) and value.strip():
        return [t.strip() for t in re.split(r"[,，]", value) if t.strip()]
    return []


def scan():
    articles = []
    categories = set()
    warnings = []

    if not CONTENT_DIR.is_dir():
        print("找不到 content/ 資料夾：%s" % CONTENT_DIR, file=sys.stderr)
        sys.exit(1)

    for dirpath, dirnames, filenames in os.walk(CONTENT_DIR):
        dir_path = Path(dirpath)
        rel_dir = dir_path.relative_to(ROOT)          # 例如 content/旅遊
        depth = len(rel_dir.parts)                     # content = 1

        # 略過隱藏資料夾（.git、.obsidian…）與 _ 開頭的草稿資料夾
        dirnames[:] = sorted(d for d in dirnames if not d.startswith((".", "_")))
        if depth == 2:
            categories.add(rel_dir.parts[1])
        # 檔案本身再多 1 段。子資料夾會讓路徑變成 depth+1，超過上限就不再往下走。
        if depth + 1 >= MAX_DEPTH:
            for d in dirnames:
                warnings.append("略過過深的資料夾：%s/%s/（路徑最多 %d 段）" % (rel_dir.as_posix(), d, MAX_DEPTH))
            dirnames[:] = []

        for name in sorted(filenames):
            if not name.lower().endswith(".md") or name.startswith((".", "_")):
                continue
            path = dir_path / name
            rel = path.relative_to(ROOT).as_posix()    # 例如 content/旅遊/sample-travel.md
            if len(rel.split("/")) > MAX_DEPTH:
                warnings.append("略過過深的檔案：%s（路徑最多 %d 段）" % (rel, MAX_DEPTH))
                continue
            if depth >= 2:
                category = rel_dir.parts[1]
                folders = list(rel_dir.parts[2:])
            else:
                category = UNCATEGORIZED
                folders = []
                categories.add(UNCATEGORIZED)

            text = path.read_text(encoding="utf-8-sig", errors="replace")
            meta, body = split_frontmatter(text)
            title = str(meta.get("title") or "").strip() or first_h1(body) or path.stem
            articles.append({
                "title": title,
                "file": name,
                "path": rel,
                "category": category,
                "folders": folders,
                "tags": norm_tags(meta.get("tags")),
                "date": str(meta.get("date") or "").strip(),
                "description": str(meta.get("description") or meta.get("summary") or "").strip(),
            })

    def cat_rank(name):
        return (CATEGORY_ORDER.index(name), "") if name in CATEGORY_ORDER else (len(CATEGORY_ORDER), name)

    # 排序：分類順序 → 日期新到舊（無日期排最後）→ 標題
    articles.sort(key=lambda a: a["title"])
    articles.sort(key=lambda a: a["date"], reverse=True)
    articles.sort(key=lambda a: cat_rank(a["category"]))

    cat_list = [
        {"name": c, "count": sum(1 for a in articles if a["category"] == c)}
        for c in sorted(categories, key=cat_rank)
    ]
    return {"categories": cat_list, "articles": articles}, warnings


def main():
    data, warnings = scan()
    for w in warnings:
        print("⚠ " + w)

    out = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    old = OUTPUT_FILE.read_text(encoding="utf-8") if OUTPUT_FILE.exists() else None
    if old == out:
        print("data/index.json 沒有變動（%d 篇文章）" % len(data["articles"]))
    else:
        with open(OUTPUT_FILE, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(out)
        print("已更新 data/index.json（%d 個分類，%d 篇文章）" % (len(data["categories"]), len(data["articles"])))


if __name__ == "__main__":
    main()
