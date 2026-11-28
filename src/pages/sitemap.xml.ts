import type { APIRoute } from 'astro';
import { categoryPath, dateKey, getPosts, groupByCategory, postPath } from '../lib/posts';
import { navigation } from '../lib/site';
import { escapeXml, xmlResponse } from '../lib/xml';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const pages = [
    ...navigation.map(({ url }) => ({ url, modified: undefined })),
    ...groupByCategory(posts).map(([name]) => ({ url: categoryPath(name), modified: undefined })),
    ...posts.map((post) => ({ url: postPath(post), modified: dateKey(post.data.date) })),
  ];

  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages.map(({ url, modified }) => `<url><loc>${escapeXml(new URL(url, site).href)}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ''}</url>`).join('\n  ')}
</urlset>`);
};
