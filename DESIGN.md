# 船舶技术笔记的版式与架构

参考 Ian K. Duncan 博客的静态页面架构与技术文章排版。站点使用 Astro 内容集合读取 Markdown，由 Astro 组件生成首页、文章、归档与分类页。文章目录在构建时写入 HTML。主题切换、阅读进度和搜索使用少量独立脚本。

导航保持一行，首页简介紧接文章索引。文章标题下方连接窄栏正文和可折叠目录。题图使用灰度，界面采用冷灰和深石板色。中文使用系统无衬线字体，西文使用站内托管的 Archivo 与 Martian Mono。

## 内容与题图

- `src/content/posts/` 存放 Markdown 文章，`src/content.config.ts` 定义文章字段。
- `src/lib/artwork.ts` 管理公共题图与署名。文章可使用 `artwork` 引用条目，也可用 `cover` 提供自己的题图和说明。
- 首页使用 Charles J. de Lacey 的[明轮拖船 Refuge 驶出怀特黑文港](https://commons.wikimedia.org/wiki/File:Paddle_tug_Refuge_towing_out_of_Whitehaven_Harbour,_1901_RMG_PY9121.jpg)。
- 文章题图来自 Library of Congress、British Museum 与 Wellcome Collection。图源与适用的许可随文章显示，题图经过裁剪与灰度处理。`public/assets/fonts/` 附字体的 SIL Open Font License。
- 早期首页使用 Thomas 的 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg)，许可为 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。两个历史图片地址随静态资产发布。

## 公开地址

旧文章继续以分类、日期和文件名生成独立的 `.html`，归档和分类保留目录式链接。订阅继续使用 `/feed.xml` 的 Atom 格式与原有条目 ID，站点地图位于 `/sitemap.xml`。
