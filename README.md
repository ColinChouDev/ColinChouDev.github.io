# Colin Blog

基于 [Hugo](https://gohugo.io/) 和 [hugo-theme-reimu](https://github.com/D-Sketon/hugo-theme-reimu) 的个人技术博客。

## 本地开发

首次克隆仓库后初始化主题：

```sh
git submodule update --init --recursive
```

启动本地预览：

```sh
hugo server --buildDrafts
```

访问 `http://localhost:1313/`。

## 写文章

```sh
hugo new content post/my-new-post.md
```

文章保存在 `content/post`。发布前填写 `description` 作为首页摘要和分享描述，并将 `draft` 设置为 `false`。修改旧文章时同步更新 `lastmod`。

默认横幅会根据屏幕宽度选择图片。只想更换首页卡片图片时，填写 `thumbnail`，例如 `/images/hello-world.svg`。设置 `cover` 会同时更换文章横幅和分享图片。卡片按 `thumbnail`、`cover`、默认横幅的顺序选图。

## 发布

确认文章内容后，提交并推送到 `main`：

```sh
git add content/post/my-new-post.md
git commit -m "publish my-new-post"
git push origin main
```

如果文章使用了新图片，也要将图片文件加入同一次提交。推送后，GitHub Actions 会自动构建并发布网站；可在仓库的 Actions 页面查看部署结果。

## 构建检查

```sh
hugo --gc --minify --cleanDestinationDir --panicOnWarning
python3 scripts/check-site.py
```

部署使用 Hugo 0.166.0 Extended。检查脚本使用 Python 3.9+ 标准库，默认检查 `public` 里的站内链接、锚点、图片、样式资源、RSS、站点地图和 CNAME。可以传入其他构建目录。脚本不访问外部网站。

提交到 `main` 的拉取请求会运行构建和检查。推送到 `main` 或在该分支手动触发工作流时，才会把通过检查的产物部署到 `gh-pages`。

## 常用配置

- 站点信息：`hugo.toml`
- 主题设置：`config/_default/params.yml`
- 默认横幅及封面使用 `static/images/banner-colin.webp` 和 `banner-colin-mobile.webp`，分享图片和回退图片使用 `banner-colin.jpg`。
- 头像使用 `static/avatar/avatar.webp`，友链和回退图片使用同目录的 `avatar.jpg`。换图时请同步更新两个版本。
- 个性化样式：`static/css/colin-blog.css`
- 关于页面：`content/about.md`

## 主题升级检查

主题配置继承自 `themes/hugo-theme-reimu/config/_default/params.yml`。升级时对照 `layouts/partials/head.html` 和主题对应模板，并验证 PJAX 切换文章时地址、描述和结构化数据同步更新。

本地托管的库由 `hugo.toml` 的挂载规则和 `layouts/partials/helpers/vendorLocalCheck.html` 共同选择，版本沿用主题的 `data/vendor.yml`。数学公式和 Mermaid 仍按文章需要从主题 CDN 加载。

图标字体来自 `@fortawesome/fontawesome-free@7.3.1`，升级时保持 `static/resources/@fortawesome/` 下的版本与主题 CSS 一致。JetBrains Mono 来自 `@fontsource-variable/jetbrains-mono@5.2.6` 的 Latin 可变字体。两套字体的许可文件随字体保存在对应目录。
