# 船舶技术笔记的视觉系统

对照 Ian K. Duncan 的首页、文章页和工程归档，采用满幅图像、冷灰与午夜蓝底色、虹彩标题、分栏编号导航和窄栏正文。中文使用系统无衬线字体，西文使用站内托管的 Archivo 与 Martian Mono。原创虹彩纹理用于页标题、色版和图像着色。

## 页面与组件

- 首页用历史船舶图像铺满首屏，站名置于图像下缘。正文先介绍站点，再以三列图文档案入口呈现近期文章。
- 文章页使用独立题图、分类入口、发布日期和阅读时长。桌面用 Canvas 将题图转为等宽字符纹理，窄屏保留色版图像。页面滚动时切换为紧凑导航，并显示阅读进度。
- 归档按年份列出文章，可按分类浏览。全文搜索、实验室及 RSS 沿用独立入口。
- `_data/editorial_nav.yml` 管理导航，`_data/editorial_art.yml` 管理题图及版权信息。文章可填 `artwork` 引用图片条目，或用 `cover` 配置自有题图及说明。文章摘要通过 `description` 展示，`stability` 由作者自行填写。

## 题图和字体

- 站点首页使用 Charles J. de Lacey 的[明轮拖船 Refuge 驶出怀特黑文港](https://commons.wikimedia.org/wiki/File:Paddle_tug_Refuge_towing_out_of_Whitehaven_Harbour,_1901_RMG_PY9121.jpg)。
- 文章题图来自 Library of Congress、British Museum 与 Wellcome Collection。各篇文末附图像来源，使用 CC BY 4.0 的作品附许可链接。题图经过裁剪、灰度调整和数字着色。
- `assets/fonts/` 附字体的 SIL Open Font License。语言和文件路径沿用原站。首页早期曾使用 Thomas 的 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg)（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)），该照片的两个公开资产地址仍可访问。

## 本地验证

```sh
bundle install
JEKYLL_ENV=production bundle exec jekyll build
bundle exec htmlproofer _site --disable-external
bundle exec jekyll serve
```

合并到 `main` 后由现有 GitHub Actions 构建、检查站内链接并部署到 `sukha.top`。
