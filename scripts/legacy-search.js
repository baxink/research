'use strict';

const { stripHTML, unescapeHTML } = require('hexo-util');

// Preserve the public JSON schema used by the standalone search page.
hexo.extend.generator.register('legacy-search', function (locals) {
  const posts = locals.posts.sort('-date').filter(post => post.draft !== true);
  const entries = posts.map(post => ({
    title: post.title,
    url: new URL(post.path, `${this.config.url}/`).pathname,
    date: post.date.clone().tz(this.config.timezone).format('YYYY.MM.DD'),
    topics: post.categories.map(category => category.name),
    text: unescapeHTML(stripHTML(post.content)).replace(/\s+/g, ' ').trim()
  }));

  return {
    path: 'search/index.json',
    data: JSON.stringify(entries, null, 2)
  };
});
