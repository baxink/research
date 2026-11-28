import type { APIRoute } from 'astro';
import { render } from 'astro:content';
import { dateKey, getPosts, postPath } from '../../lib/posts';

export const GET: APIRoute = async () => {
  const entries = await Promise.all((await getPosts()).map(async (post) => {
    const { remarkPluginFrontmatter } = await render(post);
    return {
      title: post.data.title,
      url: postPath(post),
      date: dateKey(post.data.date).replaceAll('-', '.'),
      topics: post.data.categories,
      text: remarkPluginFrontmatter?.searchText ?? '',
    };
  }));

  return Response.json(entries);
};
