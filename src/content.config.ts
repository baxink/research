import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { artwork, imageSchema } from './lib/artwork';

const posts = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.preprocess(
      (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T00:00:00+08:00`
        : value,
      z.coerce.date(),
    ),
    description: z.string().optional(),
    categories: z.array(z.string()).default([]),
    artwork: z.enum(Object.keys(artwork) as [keyof typeof artwork, ...Array<keyof typeof artwork>]).optional(),
    cover: imageSchema.optional(),
    stability: z.string().optional(),
    toc: z.boolean().default(true),
  }),
});

export const collections = { posts };
