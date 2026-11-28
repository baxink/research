# 船舶技术笔记的视觉系统

对照 Ian K. Duncan 的首页、文章页和工程归档，采用冷灰与午夜蓝底色、轻字重标题、分栏编号导航和窄栏正文。中文使用系统无衬线字体，西文使用站内托管的 Archivo 与 Martian Mono。历史题图采用灰度处理，并用渐变淡出，为标题和摘要留出对比。

## 页面与组件

- 首页在站名与简介后紧接文章列表，缩略图、标题、摘要、日期和分类按行阅读。
- 文章页使用独立题图、分类入口、发布日期和阅读时长。封面高度随文本变化，在首屏内显示正文开头。页面滚动时切换为紧凑导航，并显示阅读进度。
- 归档按年份列出文章，可按分类浏览。全文搜索、实验室及 RSS 沿用独立入口。
- `_data/editorial_nav.yml` 管理导航，`_data/editorial_art.yml` 管理题图及版权信息。文章可填 `artwork` 引用图片条目，或用 `cover` 配置自有题图及说明。文章摘要通过 `description` 展示，`stability` 由作者自行填写。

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
