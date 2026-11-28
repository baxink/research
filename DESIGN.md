# 船舶技术笔记的版式与架构

站点采用 [AstroPaper 7.2.1](https://github.com/satnaing/astro-paper/tree/217c4e3362aa481951a6e1cc8ebde4a468f1074c) 的配色、排版、图标和单栏页面组件，按中文内容调整日期及字体回退。上游许可证见 `LICENSE.astropaper`。

首页按发布时间列出标题、日期和摘要。长文使用可折叠目录。原有分享题图在文章的 Open Graph 元数据中使用，出处位于文章页尾。首页横幅及列表缩略图从页面版式中移除。

## 内容和地址

- `src/content/posts/` 存放 Markdown。文章目录、分类、归档、中文全文索引和 Atom 订阅都通过 Astro 静态构建生成。
- 文章仍以分类、日期和文件名生成独立 `.html`。订阅在 `/feed.xml`，站点地图在 `/sitemap.xml`。
- `src/lib/artwork.ts` 保存题图出处。历史图片来源包括 Royal Museums Greenwich、Library of Congress、British Museum 和 Wellcome Collection。早期首页图像 [Tug Boat](https://commons.wikimedia.org/wiki/File:Tug_Boat.jpg) 由 Thomas 提供，采用 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。
