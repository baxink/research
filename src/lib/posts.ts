import { getCollection, type CollectionEntry } from 'astro:content';
import { artwork } from './artwork';

export type Post = CollectionEntry<'posts'>;

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function dateKey(date: Date) {
  return dateFormatter.format(date);
}

export function formatDate(date: Date) {
  return dateKey(date).split('-').reverse().join('.');
}

export function categorySlug(category: string) {
  return category.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

export function categoryPath(category: string) {
  return `/categories/${categorySlug(category)}/`;
}

export function postSlug(post: Post) {
  return post.id.replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

export function postRoute(post: Post) {
  return [...post.data.categories.map(categorySlug), dateKey(post.data.date).replaceAll('-', '/'), postSlug(post)].join('/');
}

export function postPath(post: Post) {
  return `/${postRoute(post)}.html`;
}

export function postArtwork(post: Post) {
  return post.data.cover ?? (post.data.artwork ? artwork[post.data.artwork] : undefined);
}

export async function getPosts() {
  return (await getCollection('posts')).sort((a, b) =>
    b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export function groupByCategory(posts: Post[]) {
  const groups = new Map<string, Post[]>();

  for (const post of posts) {
    for (const category of new Set(post.data.categories)) {
      const entries = groups.get(category) ?? [];
      entries.push(post);
      groups.set(category, entries);
    }
  }

  return [...groups].sort(([a], [b]) => a.localeCompare(b, 'zh-CN'));
}
