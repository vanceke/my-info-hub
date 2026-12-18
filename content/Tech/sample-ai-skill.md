---
title: AI 助理 SKILL 撰寫筆記
tags: [技術, AI, SKILL, Python]
date: 2026-12-14
description: 把重複的工作流程寫成 SKILL，讓 AI 助理每次都照同樣步驟做。
---

## 什麼是 SKILL？

SKILL 是一份給 AI 助理看的「操作手冊」：用 Markdown 寫清楚**什麼時候用**、**要做哪些步驟**、**有哪些輔助腳本**。助理遇到符合描述的任務時，會先讀這份文件再動手。

## 建議的資料夾結構

~~~text
skills/
└── weekly-report/
    ├── SKILL.md          # 主說明（含 Frontmatter）
    └── scripts/
        └── collect.py    # 輔助腳本
~~~

## SKILL.md 範例

~~~markdown
---
name: weekly-report
description: 每週五整理本週 commit 與工作項目，產生週報草稿。
---

# Weekly Report

1. 執行 scripts/collect.py 取得本週 commit。
2. 依「完成 / 進行中 / 待辦」分類。
3. 產出 Markdown 週報，**不要**直接寄出。
~~~

## 輔助腳本（Python）

~~~python
#!/usr/bin/env python3
"""列出最近 7 天的 git commit，輸出成 Markdown 清單。"""
import subprocess
from datetime import date, timedelta

since = (date.today() - timedelta(days=7)).isoformat()
log = subprocess.run(
    ["git", "log", f"--since={since}", "--pretty=format:%h %ad %s", "--date=short"],
    capture_output=True, text=True, check=True,
).stdout

for line in log.splitlines():
    sha, day, msg = line.split(" ", 2)
    print(f"- {day} `{sha}` {msg}")
~~~

## 常用指令（Bash）

~~~bash
# 建立新的 SKILL 骨架
mkdir -p skills/weekly-report/scripts
touch skills/weekly-report/SKILL.md

# 本機測試腳本
python3 skills/weekly-report/scripts/collect.py | head -20
~~~

## 設定檔（YAML）

~~~yaml
skills:
  - name: weekly-report
    trigger: "every Friday 17:00"
    output: reports/{date}.md
~~~

## 撰寫心得

- **description 要寫「什麼時候用」**，助理是靠這一行判斷要不要載入
- 步驟寫成編號清單，比一大段文字更不容易被跳過
- 會寄信、刪檔的步驟要明確寫「先給使用者確認」
- 腳本盡量只用標準函式庫，換電腦也能直接跑

> 延伸閱讀：同一套「Markdown + Frontmatter」格式，也正是這個資訊庫儲存筆記的方式。
