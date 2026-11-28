# 船舶技术笔记

基于 Astro 和 GitHub Pages 的静态博客，记录船舶检验、技术规范与海事法规研究。

[访问船舶技术笔记](https://sukha.top/)

## 撰写文章

在 `src/content/posts/` 中新增 `YYYY-MM-DD-标题别名.md`。文章至少需要 `title` 和 `date`（例如 `date: '2026-11-15'`），可填写 `description`、`categories` 和 `artwork`。分类、归档、全文索引与订阅内容随文章自动生成。已发表文章的文件名、日期和分类决定公开网址。

## 本地开发

使用 Node.js 24。

```sh
npm ci
npm run dev
npm run build
npm run check:links
npm run preview
```

推送到 `main` 后，GitHub Actions 构建 `dist/`、检查站内链接并发布至 GitHub Pages。
