# 船舶技术笔记的视觉系统

站点使用 Hexo 8.1.2 与 Stellar 1.19.0。正文采用适合长篇中文阅读的行宽，表格和代码可横向滚动。站点、主题配置分别位于 `_config.yml` 和 `_config.stellar.yml`，文章、独立页面与公开资产存放于 `source/`。

- Stellar 提供主页、文章、归档、分类与侧栏快捷搜索。实验室、关于与全文搜索独立页面保留原有公开入口。
- `source/_posts/` 中的现有文章保留显式 `permalink` 与公开地址。迁移保留原文和正文标题、脚注链接。
- `source/_data/editorial_art.yml` 管理题图及版权信息，原有图片地址保持有效。题图附来源及许可信息。
- `source/assets/css/legacy-pages.css` 补充实验室与独立全文搜索页的交互控件样式。
- `/search/index.json` 由 `scripts/legacy-search.js` 在构建时生成，保留原有全文检索数据格式，对接 `/search/` 页面。Stellar 侧栏搜索使用主题生成的 `/search.json`。

## 题图和字体

- 站点首页使用 Charles J. de Lacey 的[明轮拖船 Refuge 驶出怀特黑文港](https://commons.wikimedia.org/wiki/File:Paddle_tug_Refuge_towing_out_of_Whitehaven_Harbour,_1901_RMG_PY9121.jpg)。
- 文章题图来自 Library of Congress、British Museum 与 Wellcome Collection。使用 CC BY 4.0 的作品附许可链接。题图经过裁剪与灰度调整。
- `source/assets/fonts/` 附字体的 SIL Open Font License。公开语言和文件路径沿用原站。首页早期曾使用 Thomas 的 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg)（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)），该照片的两个公开资产地址仍可访问。

## 本地验证

使用 Node.js 24 和 npm：

```sh
npm ci
npm run build
node tools/check-site.cjs
npm run server
```

合并到 `main` 后由现有 GitHub Actions 构建、检查站内链接、资产和核心功能，并部署 `public/` 到 `sukha.top`。
