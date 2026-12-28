# 船舶技术笔记

基于 Hexo 8.1.2、Stellar 1.19.0 和 GitHub Pages 构建的静态博客，记录船舶检验与规范研究相关内容。

- 🔬 检验规范
- 📚 法规研究
- ⚙️ 技术案例

## 访问

博客地址：https://sukha.top/

## 本地开发

使用 Node.js 24 和 npm：

```sh
npm ci
npm run build
node tools/check-site.cjs
npm run server
```

静态站点生成到 `public/`，提交至 `main` 后由 GitHub Actions 构建、检查并部署。站点保留既有文章地址和 `/archive/`、`/categories/`、`/about/`、`/search/`、`/feed.xml` 等入口，旧 `/lab/` 地址跳转至对应技术文章。

## 文章维护

全部文章位于 [source/_posts/](source/_posts/)。新增文章可运行 `npx hexo new "文章标题"` 后编辑生成的 Markdown，填写发布日期、分类和摘要。默认文章路径按发布日期生成；既有文章在 front matter 中显式固定 `permalink`，并应在日后编辑时保留该值。
