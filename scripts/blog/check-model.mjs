import assert from 'node:assert/strict';
import { blogSchema, assertUniqueRoutes, paginate, sortArticles, readingMinutes } from '../../src/lib/blog-model.ts';

const valid = { title: 'Article', description: 'Description', date: '2026-09-27', slug: 'article', lang: 'fr', categories: ['formation'], keyPoints: ['À retenir'] };
assert.ok(blogSchema.safeParse(valid).success);
let rejected = 0;
for (const field of ['title', 'description', 'date', 'slug', 'lang', 'categories', 'keyPoints']) {
  const candidate = { ...valid }; delete candidate[field];
  assert.equal(blogSchema.safeParse(candidate).success, false, `absence ${field}`); rejected++;
}
for (const change of [
  { title: ' ' }, { title: 1 }, { description: '' }, { description: false },
  { date: 'impossible' }, { date: '2026-02-30' }, { date: null }, { date: 42 },
  { lang: 'de' }, { slug: 'Un-slug' }, { slug: '../article' }, { slug: 'a/b' },
  { slug: 'page' }, { slug: 'category' }, { slug: '' },
  { categories: [] }, { categories: ['inconnue'] }, { categories: 'formation' },
  { keyPoints: [] }, { keyPoints: [' '] }, { keyPoints: [3] }, { keyPoints: 'texte' },
  { tags: 'tag' }, { tags: [12] },
]) {
  assert.equal(blogSchema.safeParse({ ...valid, ...change }).success, false, JSON.stringify(change)); rejected++;
}
const article = (n, lang = 'fr') => ({ id: `${lang}/${n}`, data: blogSchema.parse({ ...valid, lang, slug: `article-${n}`, date: `2026-09-${String(n).padStart(2, '0')}` }), body: 'Un texte simple.' });
const all = Array.from({ length: 26 }, (_, i) => article(i + 1));
assert.equal(sortArticles(all)[0].data.slug, 'article-26');
const tie = [article(1), { ...article(1), data: { ...article(1).data, slug: 'aaa' } }];
assert.deepEqual(sortArticles(tie).map(a => a.data.slug), ['aaa', 'article-1']);
assert.throws(() => assertUniqueRoutes([article(1), { ...article(1), id: 'different-file' }]), /Collision/);
assert.doesNotThrow(() => assertUniqueRoutes([article(1), article(1, 'en')]));
for (const [count, sizes] of [[0, [0]], [1, [1]], [7, [7]], [9, [9]], [10, [9, 1]], [18, [9, 9]], [19, [9, 9, 1]], [26, [9, 9, 8]]]) {
  const pages = paginate(sortArticles(all.slice(0, count)));
  assert.deepEqual(pages.map(p => p.articles.length), sizes, `pagination ${count}`);
  assert.equal(pages[0].hero?.data.slug, count ? `article-${count}` : undefined);
  assert.ok(pages.slice(1).every(p => !p.hero));
  assert.equal(new Set(pages.flatMap(p => p.articles.map(a => a.id))).size, count);
}
for (const count of [0, 7, 9, 10, 19]) {
  const filtered = sortArticles(all.slice(0, count));
  const pages = paginate(filtered, all[25]);
  assert.equal(pages[0].hero, all[25], 'Hero globale même hors catégorie ou catégorie vide');
  assert.deepEqual(pages.flatMap(p => p.cards), filtered);
  assert.ok(pages.every(p => p.cards.length <= 9));
  assert.equal(pages.length, Math.max(1, Math.ceil(count / 9)));
  assert.ok(pages.slice(1).every(p => !p.hero));
}
assert.equal(paginate([all[25]], all[25])[0].cards[0], all[25], 'La hero ne retire aucun article de la collection');
assert.equal(readingMinutes(''), 1);
assert.equal(readingMinutes('mot '.repeat(201)), 2);
console.log(`Blog modèle : ${rejected} entrées invalides rejetées ; collisions, tri, pagination par 9 et hero indépendante et lecture vérifiés.`);
