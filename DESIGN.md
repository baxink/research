# 船舶技术笔记的版式

站点借鉴 Ian K. Duncan 工程博客的编辑式阅读节奏。导航用短编号定位栏目，首页以站名和港作实景照片开篇，随后以日期、标题和主题排列文章。正文采用宋体、窄栏和侧边目录。海绿、灰白与独立深色配色来自《船舶技术笔记》自身的海事主题。

## 维护

- Jekyll 和 Chirpy 依赖、文章 Markdown、域名和 Pages 工作流沿用现有仓库。站点可见页面由本仓库的模板和样式控制。
- 用 `_data/editorial_nav.yml` 管理主导航。用 `assets/css/editorial.css` 管理配色、字体与排版。中文按操作系统字体回退，拉丁字体 Archivo 与 IBM Plex Mono 存在 `assets/fonts/`，该目录内附 OFL 许可。
- 文章可选填 `description`（摘要）、`stability`（如「持续更新」「已定稿」，由作者指定）及 `cover`（`src`、`alt`，以及可选的 `width`、`height`、`caption`）。现有文章正文和历史地址沿用，未批量添加稳定度标签。
- 实验室的风险评估索引位于 `lab/index.html`，链接到已发布文章的标题锚点。搜索索引随 Jekyll 构建生成。
- 首页照片为 Thomas 的 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg)，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。站点使用裁剪后的 WebP。

## 本地验证

```sh
bundle install
JEKYLL_ENV=production bundle exec jekyll build
bundle exec htmlproofer _site --disable-external
bundle exec jekyll serve
```

合并到 `main` 时由 GitHub Actions 构建、检查站内链接并重新部署到 `sukha.top`。
