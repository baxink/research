import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { rehypeEditorial } from './src/lib/markdown.mjs';

export default defineConfig({
  site: 'https://sukha.top',
  output: 'static',
  build: { format: 'preserve' },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeEditorial],
      remarkRehype: {
        footnoteLabel: '注释',
        footnoteBackLabel: (reference, rereference) =>
          `返回注释 ${reference + 1} 的引用${rereference > 1 ? `（第 ${rereference} 处）` : ''}`,
      },
    }),
  },
});
