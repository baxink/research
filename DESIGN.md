# 船舶技术笔记的视觉系统

站点使用 Minimal Mistakes 4.28.1。首页使用主题的 `home` 布局，文章使用 `single` 布局。正文采用适合长篇中文阅读的行宽，表格和代码可横向滚动。

- `_data/navigation.yml` 管理主导航。年度归档、分类、全文搜索、实验室和 RSS 保留各自的入口。
- `_data/editorial_art.yml` 管理题图及版权信息。文章可通过 `artwork` 引用题图，也可通过 `cover` 提供自有题图。题图下方保留来源和许可。
- `assets/css/reading.css` 补充长文、题图及站内搜索与实验室页面的样式。

## 题图和字体

- 站点首页使用 Charles J. de Lacey 的[明轮拖船 Refuge 驶出怀特黑文港](https://commons.wikimedia.org/wiki/File:Paddle_tug_Refuge_towing_out_of_Whitehaven_Harbour,_1901_RMG_PY9121.jpg)。
- 文章题图来自 Library of Congress、British Museum 与 Wellcome Collection。各篇文末附图像来源，使用 CC BY 4.0 的作品附许可链接。题图经过裁剪与灰度调整。
- `assets/fonts/` 附字体的 SIL Open Font License。语言和文件路径沿用原站。首页早期曾使用 Thomas 的 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg)（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)），该照片的两个公开资产地址仍可访问。

## 本地验证

```sh
bundle install
JEKYLL_ENV=production bundle exec jekyll build
bundle exec htmlproofer _site --disable-external
bundle exec jekyll serve
```

合并到 `main` 后由现有 GitHub Actions 构建、检查站内链接并部署到 `sukha.top`。
