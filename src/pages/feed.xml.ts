import type { APIRoute } from 'astro';
import { getPosts, postPath } from '../lib/posts';
import { site as blog } from '../lib/site';
import { escapeXml, xmlResponse } from '../lib/xml';

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getPosts()).slice(0, 10);
  const origin = new URL('/', site).href;
  const title = escapeXml(blog.title);
  const entries = posts.map((post) => {
    const url = escapeXml(new URL(postPath(post), origin).href);
    const date = post.data.date.toISOString();
    const categories = post.data.categories.map((category) => `<category term="${escapeXml(category)}" />`).join('');
    return `<entry>
      <title>${escapeXml(post.data.title)}</title>
      <link rel="alternate" type="text/html" href="${url}" />
      <id>${url}</id>
      <published>${date}</published>
      <updated>${date}</updated>
      <content type="text/html" src="${url}" />
      ${post.data.description ? `<summary>${escapeXml(post.data.description)}</summary>` : ''}
      ${categories}
    </entry>`;
  });

  return xmlResponse(`<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${blog.lang}">
  <id>${origin}</id>
  <title>${title}</title>
  <subtitle>${escapeXml(blog.description)}</subtitle>
  <updated>${(posts[0]?.data.date ?? new Date()).toISOString()}</updated>
  <author><name>${title}</name><uri>${origin}</uri></author>
  <link rel="self" type="application/atom+xml" href="${origin}feed.xml" />
  <link rel="alternate" type="text/html" href="${origin}" />
  <icon>${new URL(blog.avatar, origin).href}</icon>
  ${entries.join('\n  ')}
</feed>`, 'application/atom+xml');
};
