import { z } from 'astro/zod';

export const blogLocales = ['fr', 'en', 'it'] as const;
export const categoryIds = ['formation', 'securite', 'cyberforma', 'ess', 'ia',
  'inclusion-numerique', 'accessibilite-numerique', 'demarches-administratives',
  'gouvernance-pedagogique', 'harcelement-prevention', 'tips-astuces', 'reflexion'] as const;
export type BlogLocale = typeof blogLocales[number];
export type Category = typeof categoryIds[number];
const text = z.string().trim().min(1);
// Reject calendar overflow for strings. The loader additionally checks raw YAML
// dates before its parser can silently normalize February 30 into March.
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/)
  .refine(value => {
    const day = value.slice(0, 10);
    const parsedDay = new Date(`${day}T00:00:00Z`);
    return Number.isFinite(Date.parse(value)) && Number.isFinite(parsedDay.getTime())
      && parsedDay.toISOString().slice(0, 10) === day;
  }, 'Date calendrier invalide');
export const blogSchema = z.object({
  title: text,
  description: text,
  date: z.preprocess(value => value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : value, date),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .refine(value => !['page', 'category'].includes(value), 'Slug réservé à la navigation'),
  lang: z.enum(blogLocales),
  categories: z.array(z.enum(categoryIds)).min(1),
  tags: z.array(text).optional(),
  keyPoints: z.array(text).min(1),
});
export type BlogData = z.infer<typeof blogSchema>;
export type BlogArticle = { id: string; data: BlogData; body?: string };
export const blogPaths = { fr: '/fr/blog/', en: '/en/blog/', it: '/it/blog/' };
export const articlePath = (article: BlogArticle) => `${blogPaths[article.data.lang]}${article.data.slug}/`;
export const categoryPath = (lang: BlogLocale, category: Category) => `${blogPaths[lang]}category/${category}/`;
export const pagePath = (base: string, page: number) => page === 1 ? base : `${base}page/${page}/`;

export function assertUniqueRoutes(articles: BlogArticle[]) {
  const routes = new Map<string, string>();
  for (const article of articles) {
    const route = articlePath(article);
    if (routes.has(route)) throw new Error(`Collision blog ${route} : ${routes.get(route)} et ${article.id}`);
    routes.set(route, article.id);
  }
}
export function sortArticles<T extends BlogArticle>(articles: T[]): T[] {
  return [...articles].sort((a, b) => Date.parse(b.data.date) - Date.parse(a.data.date)
    || (a.data.slug < b.data.slug ? -1 : a.data.slug > b.data.slug ? 1 : 0));
}
// The hero is independent of the collection and never consumes a page slot.
export function paginate<T extends BlogArticle>(articles: T[], latest: T | undefined = articles[0]) {
  const size = 9;
  const count = Math.max(1, Math.ceil(articles.length / size));
  return Array.from({ length: count }, (_, index) => {
    const cards = articles.slice(index * size, (index + 1) * size);
    return { page: index + 1, count, articles: cards, cards, hero: index === 0 ? latest : undefined };
  });
}
export function readingMinutes(markdown: string) {
  const plain = markdown.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*_`~>|]/g, ' ');
  return Math.max(1, Math.ceil((plain.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) ?? []).length / 200));
}
