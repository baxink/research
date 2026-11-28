import { glob, readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { parse } from 'parse5';

const root = resolve('dist');
const origin = `https://${(await readFile(resolve(root, 'CNAME'), 'utf8')).trim()}`;
const pages = new Map();
const errors = new Set();

function collect(node, ids, links) {
  for (const { name, value } of node.attrs ?? []) {
    if (name === 'id') ids.add(value);
    if ((name === 'href' || name === 'src') && value) links.push(value);
  }
  for (const child of node.childNodes ?? []) collect(child, ids, links);
}

for await (const file of glob('**/*.html', { cwd: root })) {
  const ids = new Set();
  const links = [];
  collect(parse(await readFile(resolve(root, file), 'utf8')), ids, links);

  const path = `/${file.split(sep).map(encodeURIComponent).join('/')}`;
  const route = path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path;
  pages.set(path, { route, ids, links });
}

async function checkLink(from, link) {
  if (link === '#') return;

  try {
    const target = new URL(link, origin + from);
    if (target.origin !== origin) return;

    const path = target.pathname.endsWith('/') ? `${target.pathname}index.html` : target.pathname;
    const file = resolve(root, `.${decodeURIComponent(path)}`);
    if (!file.startsWith(root + sep)) throw new Error('Path outside build directory');

    const info = await stat(file).catch(() => undefined);
    if (info?.isDirectory()) {
      const directoryIndex = await stat(resolve(file, 'index.html')).catch(() => undefined);
      if (!directoryIndex?.isFile()) throw new Error('Missing index');
    } else if (!info?.isFile()) {
      throw new Error('Missing file');
    }

    if (target.hash) {
      const normalizedPath = path.split('/').map((segment) => encodeURIComponent(decodeURIComponent(segment))).join('/');
      const page = pages.get(info.isDirectory() ? `${normalizedPath}/index.html` : normalizedPath);
      if (page && !page.ids.has(decodeURIComponent(target.hash.slice(1)))) throw new Error('Missing fragment');
    }
  } catch (error) {
    errors.add(`${from} → ${link} (${error.message})`);
  }
}

for (const { route, links } of pages.values()) {
  await Promise.all(links.map((link) => checkLink(route, link)));
}

if (pages.size === 0) errors.add('No HTML pages found');
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked internal links, assets and fragments on ${pages.size} pages.`);
}
