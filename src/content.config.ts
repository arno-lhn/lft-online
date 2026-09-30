import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { blogSchema } from './lib/blog-model';
import { parseBlogMarkdown } from './lib/blog-source';
import { readFileSync } from 'node:fs';

export const collections = {
  blog: defineCollection({
    loader: glob({
      pattern: '**/*.md',
      base: process.env.LFT_BLOG_FIXTURES === '1' ? './.blog-test/content' : './src/content/blog',
      // File identity lets the corpus validator detect duplicate public slugs
      // without the content store overwriting one of the two entries first.
      generateId: ({ entry, base }) => {
        parseBlogMarkdown(readFileSync(new URL(encodeURI(entry), base), 'utf8'), entry);
        return entry;
      },
    }),
    schema: blogSchema,
  }),
};
