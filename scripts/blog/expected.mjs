import fs from 'node:fs';
import { readBlogCorpus } from '../../src/lib/blog-source.ts';

// Build expectations from the corpus, not from rendered routes or components.
export function blogExpectations(base = 'src/content/blog') {
  const articles = readBlogCorpus(base);
  const expected = [];
  const addList = (lang, common, local, category, latest) => {
    const root = `/${lang}/blog/${category ? `category/${category}/` : ''}`;
    const total = Math.max(1, Math.ceil(local.length / 9));
    for (let page = 1; page <= total; page++) {
      const slice = local.slice((page - 1) * 9, page * 9);
      expected.push({
        route: root + (page === 1 ? '' : `page/${page}/`), lang, common, kind: 'list', category, page, total,
        articles: slice, hero: page === 1 ? latest : undefined,
        title: `${category ? `${common.blog.categories[category]} — ` : ''}${common.blog.title}${page > 1 ? ` — ${common.blog.page.replace('{{number}}', String(page))}` : ''}`,
        description: category ? `${common.blog.categories[category]} — ${common.blog.description}` : common.blog.description,
      });
    }
  };
  for (const lang of ['fr', 'en', 'it']) {
    const common = JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}/common.json`, 'utf8'));
    const local = articles.filter(a => a.data.lang === lang);
    addList(lang, common, local, undefined, local[0]);
    for (const category of Object.keys(common.blog.categories)) addList(lang, common, local.filter(a => a.data.categories.includes(category)), category, local[0]);
    local.forEach((article, i) => expected.push({
      route: `/${lang}/blog/${article.data.slug}/`, lang, common, kind: 'article', article,
      other: local[i + 1] ?? local[i - 1],
      title: `${article.data.title} — ${common.site.name}`, description: article.data.description,
    }));
  }
  return expected;
}
