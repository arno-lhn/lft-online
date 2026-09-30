import { getCollection } from 'astro:content';
import { assertUniqueRoutes, sortArticles } from './blog-model';

export async function getBlogArticles() {
  const articles = await getCollection('blog');
  assertUniqueRoutes(articles);
  return sortArticles(articles);
}
