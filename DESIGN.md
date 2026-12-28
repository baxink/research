# 船舶技术笔记的视觉系统

站点使用 Hexo 8.1.2 与 Stellar 1.19.0。正文采用适合长篇中文阅读的行宽，表格和代码可横向滚动。站点、主题配置分别位于 `_config.yml` 和 `_config.stellar.yml`，文章、独立页面与公开资产存放于 `source/`。

- Stellar 提供主页、文章、归档、分类与侧栏快捷搜索，侧栏菜单包含文章和关于。关于与全文搜索独立页面保留原有公开入口，旧 `/lab/` 地址跳转至某自主航行纯电拖轮风险评估的不足及分析一文。
- `source/_posts/` 中的现有文章保留显式 `permalink` 与公开地址。迁移保留原文和正文标题、脚注链接。
- `source/assets/css/legacy-pages.css` 补充独立全文搜索页的交互控件样式。
- `/search/index.json` 由 `scripts/legacy-search.js` 在构建时生成，保留原有全文检索数据格式，对接 `/search/` 页面。Stellar 侧栏搜索使用主题生成的 `/search.json`。

## 字体和旧版照片

- `source/assets/fonts/` 附字体的 SIL Open Font License。
- 早期首页照片 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg)（Thomas，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)）保留两个原始资源地址，页面不再引用。

## 本地验证

使用 Node.js 24 和 npm：

```sh
npm ci
npm run build
node tools/check-site.cjs
npm run server
```

合并到 `main` 后由现有 GitHub Actions 构建、检查站内链接、资产和核心功能，并部署 `public/` 到 `sukha.top`。
