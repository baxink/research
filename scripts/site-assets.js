'use strict';

const fs = require('node:fs');
const path = require('node:path');

hexo.extend.generator.register('local-jquery', function () {
  return {
    path: 'assets/vendor/jquery.min.js',
    data: () => fs.createReadStream(require.resolve('jquery/dist/jquery.min.js'))
  };
});

hexo.on('generateBefore', () => {
  // The real Stellar views stay installed as an npm theme; the site-specific
  // overrides are rendered from this project rather than editing node_modules.
  const overrides = path.join(hexo.base_dir, 'overrides');
  if (!fs.existsSync(overrides)) return;
  for (const name of fs.readdirSync(overrides, { recursive: true })) {
    if (!name.endsWith('.ejs')) continue;
    hexo.theme.setView(name, fs.readFileSync(path.join(overrides, name), 'utf8'));
  }
});

// The disabled CDN plugins require no preconnect on our pages.
hexo.extend.filter.register('after_render:html', function (html) {
  return html.replace(/<link[^>]*rel=['"](?:dns-prefetch|preconnect)['"][^>]*>/gi, '');
});

// Keep absolute publication dates and label the native mobile sidebar control.
hexo.extend.filter.register('after_render:html', function (html) {
  return html
    .replace(/ id="post-meta"/g, ' data-post-meta="absolute"')
    .replace(/class='sidebar-toggle mobile'/g, "class='sidebar-toggle mobile' aria-label='打开或关闭侧栏目录'");
});

// Stellar prefixes the configured root to post.path; Hexo 8 puts a leading
// slash on explicitly preserved permalinks. Normalize the native index.
let searchWrapped = false;
hexo.extend.filter.register('before_generate', function () {
  if (searchWrapped) return;
  const original = hexo.extend.generator.get('search_json_generator');
  if (!original) return;
  searchWrapped = true;
  hexo.extend.generator.register('search_json_generator', async function (locals) {
    const result = await original.call(this, locals);
    if (!result.data) return result;
    const posts = JSON.parse(result.data);
    posts.forEach(post => {
      if (post.path) post.path = '/' + post.path.replace(/^\/+/, '');
    });
    result.data = JSON.stringify(posts);
    return result;
  });
});
