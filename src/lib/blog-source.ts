import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from 'astro/markdown';
import { blogSchema, assertUniqueRoutes, sortArticles } from './blog-model.ts';

export function parseBlogMarkdown(source: string, id: string) {
  const { frontmatter, rawFrontmatter, content } = parseFrontmatter(source);
  if (!/^\uFEFF?---\s*\r?\n/.test(source)) throw new Error(`${id}: frontmatter YAML requis`);
  if (frontmatter.date instanceof Date) {
    const literal = /^date:\s*(\d{4}-\d{2}-\d{2})(?:[Tt \t]|\s*$)/m.exec(rawFrontmatter)?.[1];
    if (!literal || !blogSchema.shape.date.safeParse(literal).success) {
      throw new Error(`${id}: date YAML invalide`);
    }
  }
  return { id, data: blogSchema.parse(frontmatter), body: content };
}

export function readBlogCorpus(base = 'src/content/blog') {
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : file.endsWith('.md') ? [file] : [];
  });
  const articles = walk(base).map(file => parseBlogMarkdown(fs.readFileSync(file, 'utf8'), path.relative(base, file)));
  assertUniqueRoutes(articles);
  return sortArticles(articles);
}
