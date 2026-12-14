---
title: "博客开始运行"
description: "第一篇文章，记录我怎么用 Hugo 写草稿、在本地预览，再交给 GitHub Actions 自动发布。"
thumbnail: "/images/hello-world.svg"
date: 2026-08-12T00:00:00+08:00
lastmod: 2026-12-14T00:00:00+08:00
draft: false
tags:
  - Hugo
  - 博客
categories:
  - 随笔
toc: true
math: false
mermaid: false
---

博客的第一版已经搭建完成。

它使用 Hugo 生成静态页面，文章以 Markdown 文件保存在 `content/post` 目录中。之后可以通过下面的命令创建新文章：

```sh
hugo new content post/my-new-post.md
```

新文章默认是草稿。完成后，将文章头部的 `draft` 改为 `false`，提交并推送到 `main`；GitHub Actions 会自动构建并发布。

## 本地预览

```sh
hugo server --buildDrafts
```

浏览器访问 `http://localhost:1313/`，即可预览博客。

## 正式构建

```sh
hugo --gc --minify --cleanDestinationDir --panicOnWarning
python3 scripts/check-site.py
```

生成的网站位于 `public` 目录。仓库里的检查脚本会核对站内链接、图片、RSS、站点地图和域名配置。确认通过后，提交文章和用到的图片，推送到 `main` 即可，无需提交 `public`。
