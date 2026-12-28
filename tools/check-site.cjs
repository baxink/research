'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const output = path.resolve(process.argv[2] || 'public');
const site = new URL('https://sukha.top/');
const legacyPosts = [
  '/检验规范/2025/04/14/纯电池动力客船FSCO年度检验简要大纲.html',
  '/技术案例/emc/2026/04/30/EMC-construction-improvement.html',
  '/技术案例/2026/11/14/inland-passenger-ship-emergency-muster-alarm.html',
  '/技术案例/2026/11/15/autonomous-electric-tug-risk-assessment.html'
];
const legacyRoutes = [
  '/', '/about/', '/archive/', '/categories/', '/categories/emc/', '/categories/技术案例/',
  '/categories/检验规范/', '/lab/', '/search/', '/404.html', '/feed.xml', '/sitemap.xml',
  '/robots.txt', '/search/index.json', '/CNAME', '/assets/img/avatar.png',
  '/assets/img/editorial/harbor-tug-1440.webp',
  '/assets/img/editorial/harbor-tug-800.webp', '/assets/fonts/archivo-OFL.txt',
  '/assets/fonts/archivo-latin.woff2', '/assets/fonts/martian-mono-OFL.txt',
  '/assets/fonts/martian-mono-latin.woff2', '/assets/js/search.js', ...legacyPosts
];

function decodeEntities(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[\da-f]+);/gi, entity => {
    const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
    if (entity[1] !== '#') return named[entity.slice(1, -1).toLowerCase()];
    const code = entity[2].toLowerCase() === 'x'
      ? Number.parseInt(entity.slice(3), 16)
      : Number.parseInt(entity.slice(2), 10);
    return String.fromCodePoint(code);
  });
}

function htmlTags(html) {
  const markup = html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b((?:"[^"]*"|'[^']*'|[^'">])*)>[\s\S]*?<\/\1\s*>/gi, '<$1$2>');
  const pattern = /<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
  return [...markup.matchAll(pattern)].map(([, name, source]) => {
    const attrPattern = /\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    const attributes = Object.fromEntries([...source.matchAll(attrPattern)].map(
      ([, key, quoted, single, bare]) => [key.toLowerCase(), decodeEntities(quoted ?? single ?? bare ?? '')]
    ));
    return { name: name.toLowerCase(), attributes };
  });
}

function listFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const filename = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(filename) : [filename];
  });
}

function fileFor(url) {
  const pathname = decodeURIComponent(url.pathname);
  let filename = path.resolve(output, `.${pathname}`);
  assert.ok(filename === output || filename.startsWith(output + path.sep), `Invalid route: ${url.href}`);
  if (fs.existsSync(filename) && fs.statSync(filename).isDirectory()) filename = path.join(filename, 'index.html');
  return filename;
}

function routeFile(route) {
  const url = new URL(route, site);
  assert.equal(url.origin, site.origin, `Expected a site URL: ${route}`);
  const filename = fileFor(url);
  assert.ok(fs.existsSync(filename) && fs.statSync(filename).isFile(), `Missing route: ${route}`);
  return filename;
}

function publicUrl(filename) {
  const relative = path.relative(output, filename).split(path.sep).map(encodeURIComponent).join('/');
  return new URL('/' + relative.replace(/(^|\/)index\.html$/, '$1'), site);
}

function checkLinks(files) {
  const pages = new Map(files.filter(filename => filename.endsWith('.html')).map(filename => [
    filename, htmlTags(fs.readFileSync(filename, 'utf8'))
  ]));
  const anchors = new Map([...pages].map(([filename, tags]) => [filename, new Set(tags.flatMap(
    ({ name, attributes }) => [attributes.id, name === 'a' ? attributes.name : null].filter(Boolean)
  ))]));
  const errors = [];
  let checked = 0;

  function checkReference(reference, filename) {
    if (!reference || reference === '#') return;
    try {
      const url = new URL(reference, publicUrl(filename));
      if (url.origin !== site.origin) return;
      checked++;
      const target = fileFor(url);
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        throw new Error('missing target');
      }
      if (target === routeFile('/lab/')) throw new Error('link to retired lab page');
      if (url.hash && anchors.has(target)) {
        const fragment = decodeURIComponent(url.hash.slice(1));
        if (fragment.toLowerCase() !== 'top' && !anchors.get(target).has(fragment)) throw new Error('missing anchor');
      }
    } catch (error) {
      errors.push(`${path.relative(output, filename)} → ${reference}: ${error.message}`);
    }
  }

  for (const [filename, tags] of pages) {
    for (const { attributes } of tags) {
      for (const name of ['href', 'src', 'data-src', 'poster', 'action']) checkReference(attributes[name], filename);
      if (attributes.srcset && !attributes.srcset.trim().startsWith('data:')) {
        for (const candidate of attributes.srcset.split(',')) {
          checkReference(candidate.trim().split(/\s+/)[0], filename);
        }
      }
    }
  }
  for (const filename of files.filter(filename => filename.endsWith('.css'))) {
    const css = fs.readFileSync(filename, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of css.matchAll(/\burl\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/gi)) {
      checkReference(match[1] ?? match[2] ?? match[3], filename);
    }
  }
  assert.equal(errors.length, 0, `Found broken local links/assets:\n${errors.join('\n')}`);
  console.log(`Checked ${checked} local link and asset references across ${pages.size} HTML pages.`);
}

function checkFeeds() {
  const feed = fs.readFileSync(routeFile('/feed.xml'), 'utf8');
  const sitemap = fs.readFileSync(routeFile('/sitemap.xml'), 'utf8');
  const feedLinks = htmlTags(feed).filter(tag => tag.name === 'link' && tag.attributes.href)
    .map(tag => decodeURIComponent(new URL(tag.attributes.href, site).pathname));
  const sitemapLinks = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(match => decodeURIComponent(new URL(decodeEntities(match[1]), site).pathname));
  for (const route of [...feedLinks, ...sitemapLinks]) {
    assert.notEqual(routeFile(route), routeFile('/lab/'), `Retired lab page is indexed in RSS or sitemap: ${route}`);
  }
  for (const article of legacyPosts) {
    assert.ok(feedLinks.includes(article), `Feed is missing ${article}`);
    assert.ok(sitemapLinks.includes(article), `Sitemap is missing ${article}`);
  }
  assert.equal(fs.readFileSync(routeFile('/CNAME'), 'utf8').trim(), site.hostname);
}

function checkHomeNavigation() {
  const tags = htmlTags(fs.readFileSync(routeFile('/'), 'utf8'));
  const routes = new Set(tags.flatMap(tag => {
    const href = tag.name === 'a' ? tag.attributes.href : tag.name === 'form' ? tag.attributes.action : null;
    if (!href) return [];
    const url = new URL(href, site);
    return url.origin === site.origin ? [url.pathname.replace(/\/$/, '') || '/'] : [];
  }));
  for (const route of ['/archive', '/categories', '/about', '/search', '/feed.xml']) {
    assert.ok(routes.has(route), `Home navigation is missing ${route}`);
  }
  const menu = tags.filter(tag => tag.name === 'a' && tag.attributes.class?.split(/\s+/).includes('nav-item'));
  assert.deepEqual(menu.map(tag => tag.attributes.href), ['/', '/about/'], 'Sidebar must contain only posts and about');
}

function checkLabRedirect() {
  const tags = htmlTags(fs.readFileSync(routeFile('/lab/'), 'utf8'));
  const meta = tags.filter(tag => tag.name === 'meta');
  const refresh = meta.find(tag => tag.attributes['http-equiv']?.toLowerCase() === 'refresh');
  const target = refresh?.attributes.content?.match(/^0;\s*url=(.+)$/i)?.[1];
  assert.ok(target, 'Retired lab page must redirect immediately');
  assert.equal(new URL(target, site).href, new URL(legacyPosts[3], site).href, 'Wrong lab redirect target');
  assert.ok(meta.some(tag => tag.attributes.name === 'robots'
    && tag.attributes.content?.split(/\s*,\s*/).includes('noindex')), 'Retired lab page must have noindex');
  assert.ok(tags.some(tag => tag.name === 'a' && tag.attributes.href
    && new URL(tag.attributes.href, site).href === new URL(legacyPosts[3], site).href), 'Lab redirect must provide a fallback link');
  assert.ok(!tags.some(tag => tag.name === 'details' || tag.name === 'nav'), 'Retired lab page must contain only a redirect');
}

function jsonAt(route) {
  return JSON.parse(fs.readFileSync(routeFile(route), 'utf8'));
}

function checkSearchIndexes() {
  const entries = jsonAt('/search/index.json');
  assert.ok(Array.isArray(entries) && entries.length >= legacyPosts.length);
  const indexed = new Map();
  for (const entry of entries) {
    assert.ok(typeof entry.title === 'string' && entry.title.length > 0);
    assert.match(entry.date, /^\d{4}\.\d{2}\.\d{2}$/);
    assert.ok(Array.isArray(entry.topics) && entry.topics.every(topic => typeof topic === 'string'));
    assert.ok(typeof entry.text === 'string' && entry.text.length > 0);
    assert.notEqual(routeFile(entry.url), routeFile('/lab/'), 'Retired lab page is indexed in full-text search');
    const route = decodeURIComponent(new URL(entry.url, site).pathname);
    assert.ok(!indexed.has(route), `Duplicate search result: ${route}`);
    indexed.set(route, entry);
  }
  for (const article of legacyPosts) {
    assert.ok(indexed.has(article), `Search index is missing ${article}`);
    const date = article.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//).slice(1).join('.');
    assert.equal(indexed.get(article).date, date, `Wrong publication date: ${article}`);
  }
  assert.ok(indexed.get(legacyPosts[1]).text.includes('首制'), 'Search index must include full article text');
  assert.ok(indexed.get(legacyPosts[3]).text.includes('人机交互'), 'Search index must include full article text');

  const nativeEntries = jsonAt('/search.json');
  assert.ok(Array.isArray(nativeEntries));
  const nativeRoutes = new Set(nativeEntries.map(entry => {
    assert.notEqual(routeFile(entry.path), routeFile('/lab/'), 'Retired lab page is indexed in Stellar search');
    assert.ok(typeof entry.content === 'string' && entry.content.length > 0);
    return decodeURIComponent(new URL(entry.path, site).pathname);
  }));
  for (const article of legacyPosts) assert.ok(nativeRoutes.has(article), `Stellar search index is missing ${article}`);
  return entries;
}

async function checkSearchPage(entries) {
  const tags = htmlTags(fs.readFileSync(routeFile('/search/'), 'utf8'));
  assert.ok(tags.some(tag => tag.attributes['data-index'] === '/search/index.json'));
  assert.ok(tags.some(tag => tag.name === 'script' && tag.attributes.src === '/assets/js/search.js'));
  assert.ok(tags.some(tag => tag.name === 'label' && tag.attributes.for === 'site-search-query'));
  assert.equal(tags.filter(tag => tag.attributes.id === 'site-search-query').length, 1);
  assert.ok(tags.some(tag => Object.hasOwn(tag.attributes, 'data-search-controls') && Object.hasOwn(tag.attributes, 'hidden')));
  assert.ok(tags.some(tag => Object.hasOwn(tag.attributes, 'data-search-fallback')));

  // Exercise the shipped script with the same minimal DOM operations used by the page.
  const code = fs.readFileSync(routeFile('/assets/js/search.js'), 'utf8');
  function element() {
    return {
      hidden: false, value: '', textContent: '', children: [],
      append(...items) { this.children.push(...items); },
      prepend(...items) { this.children.unshift(...items); },
      replaceChildren() { this.children = []; },
      addEventListener(event, callback) { this[event] = callback; }
    };
  }
  async function load(ok) {
    const input = element();
    const status = element();
    const results = element();
    const fallback = element();
    const controls = element();
    controls.hidden = true;
    controls.querySelector = selector => ({ input, '[role="status"]': status, ul: results })[selector];
    const selectors = {
      '[data-search-controls]': controls, '[data-search-fallback]': fallback
    };
    const panel = { dataset: { index: '/search/index.json' }, querySelector: selector => selectors[selector] };
    await vm.runInNewContext(code, {
      document: { querySelector: () => panel, createElement: element },
      location: { search: '?q=%EF%BC%A5%EF%BC%AD%EF%BC%A3%20%E9%A6%96%E5%88%B6' },
      URLSearchParams,
      fetch: async url => {
        assert.equal(url, '/search/index.json');
        return { ok, json: async () => entries };
      }
    });
    return { input, status, results, fallback, controls };
  }
  const loaded = await load(true);
  assert.equal(loaded.controls.hidden, false);
  assert.equal(loaded.fallback.hidden, true);
  assert.ok(loaded.results.children.some(item => decodeURIComponent(item.children[0].href) === legacyPosts[1]),
    'Search should match full-width uppercase terms and article text');
  loaded.input.value = '人机交互';
  loaded.input.input();
  assert.ok(loaded.results.children.some(item => decodeURIComponent(item.children[0].href) === legacyPosts[3]));
  loaded.input.value = '不存在的测试关键词 navis-404';
  loaded.input.input();
  assert.equal(loaded.status.textContent, '找到 0 篇文章');
  assert.equal(loaded.results.children.length, 0);
  loaded.input.value = '';
  loaded.input.input();
  assert.equal(loaded.status.textContent, '');
  const failed = await load(false);
  assert.equal(failed.controls.hidden, true);
  assert.equal(failed.fallback.hidden, false);
  assert.equal(failed.fallback.children[0], '搜索暂不可用。');
}

async function main() {
  for (const route of legacyRoutes) routeFile(route);
  checkLinks(listFiles(output));
  checkFeeds();
  checkHomeNavigation();
  checkLabRedirect();
  await checkSearchPage(checkSearchIndexes());
  console.log('Legacy routes, sidebar navigation, lab redirect, RSS, sitemap and full-text search passed.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
