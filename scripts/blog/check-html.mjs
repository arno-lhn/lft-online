import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { blogExpectations } from './expected.mjs';
import { readingMinutes } from '../../src/lib/blog-model.ts';

export const decode = text => text.replace(/&(?:amp|lt|gt|quot|apos|#39|#x27);/g, e => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'", '&#x27;': "'" })[e]);
export const attr = (tag, name) => decode(new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? '');
const origin = 'https://formation-pour-tous.fr';
const textContent = html => decode(html.replace(/<[^>]*>/g, '')).trim();

export function validateBlogBreadcrumb(html, spec) {
  const navs = [...html.matchAll(/<nav\b[^>]*class="site-breadcrumb[^>]*>[\s\S]*?<\/nav>/g)];
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(m => JSON.parse(m[1])).filter(s => s['@type'] === 'BreadcrumbList');
  if (spec.kind !== 'article') {
    assert.equal(navs.length, 0); assert.equal(schemas.length, 0); return;
  }
  assert.equal(navs.length, 1); assert.equal(schemas.length, 1);
  const nav = navs[0][0];
  assert.equal(attr(nav, 'aria-label'), spec.common.navigation.breadcrumb);
  const items = [...nav.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1]);
  assert.equal(items.length, 3);
  const names = [spec.common.navigation.home, spec.common.navigation.blog, spec.article.data.title];
  const routes = [`/${spec.lang}`, `/${spec.lang}/blog/`, spec.route];
  items.forEach((item, i) => {
    assert.equal(textContent(item.replace(/<span\b[^>]*aria-hidden="true"[^>]*>.*?<\/span>/g, '')), names[i]);
    if (i < 2) assert.equal(attr(item, 'href'), routes[i]);
    else { assert.match(item, /aria-current="page"/); assert.doesNotMatch(item, /<a\b/); }
  });
  assert.deepEqual(schemas[0].itemListElement, names.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + routes[i] })));
  assert.ok(html.indexOf(nav) < html.indexOf('<h1'));
}

export function validateBlogHtml(html, spec) {
  assert.equal(attr(/<html\b[^>]*>/.exec(html)?.[0] ?? '', 'lang'), spec.lang);
  assert.equal(textContent(/<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? ''), spec.title);
  const meta = [...html.matchAll(/<meta\b[^>]*>/g)].map(m => m[0]);
  assert.equal(attr(meta.find(tag => attr(tag, 'name') === 'description') ?? '', 'content'), spec.description);
  assert.equal(attr(meta.find(tag => attr(tag, 'name') === 'robots') ?? '', 'content'), 'index, follow');
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(m => m[0]);
  const canonical = links.filter(tag => attr(tag, 'rel') === 'canonical');
  assert.equal(canonical.length, 1); assert.equal(attr(canonical[0], 'href'), origin + spec.route);
  const alternates = links.filter(tag => attr(tag, 'rel') === 'alternate');
  if (spec.kind === 'list' && !spec.category && spec.page === 1) {
    assert.equal(alternates.length, 4);
    for (const lang of ['fr', 'en', 'it', 'x-default']) {
      assert.equal(attr(alternates.find(tag => attr(tag, 'hreflang') === lang) ?? '', 'href'), `${origin}/${lang === 'x-default' ? 'fr' : lang}/blog/`);
    }
  } else assert.equal(alternates.length, 0, 'Aucune relation linguistique inventée');
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.match(html, /<main id="main-content"/);
  assert.match(html, /class="site-header"/); assert.match(html, /class="site-footer"/);
  assert.doesNotMatch(html, /class="app-navbar/);
  const header = /<header\b[^>]*class="site-header"[^>]*>[\s\S]*?<\/header>/.exec(html)?.[0] ?? '';
  for (const lang of ['fr', 'en', 'it']) {
    assert.match(header, new RegExp(`<option[^>]*value="/${lang}/blog/"`));
    assert.match(header, new RegExp(`<a[^>]*href="/${lang}/blog/"[^>]*>\\s*(Français|English|Italiano)`));
  }
  assert.doesNotMatch(header, /this.value \+ window.location/);
  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map(m => m[0]);
  const footer = /<footer\b[^>]*class="site-footer"[^>]*>[\s\S]*?<\/footer>/.exec(html)?.[0] ?? '';
  const blogLinks = [...(header + footer).matchAll(/<a\b[^>]*>/g)].map(m => m[0]).filter(tag => attr(tag, 'href') === `/${spec.lang}/blog/`);
  assert.ok(blogLinks.length >= 3);
  blogLinks.forEach(tag => { assert.equal(attr(tag, 'target'), ''); assert.equal(attr(tag, 'rel'), ''); });
  assert.match(html, /id="site-support-title"/);
  assert.ok(html.indexOf('id="site-support-title"') < html.indexOf('<footer'));
  assert.ok(anchors.some(tag => attr(tag, 'href').startsWith('https://www.helloasso.com/')));
  assert.ok(anchors.some(tag => attr(tag, 'href') === `/${spec.lang}/${{fr:'mentions-legales',en:'legal-notice',it:'note-legali'}[spec.lang]}`));
  assert.ok(anchors.some(tag => attr(tag, 'href') === `/${spec.lang}/${{fr:'comite-pedagogique',en:'committee',it:'comitato-pedagogico'}[spec.lang]}`));
  const supportCards = [...html.matchAll(/<section class="site-support__card"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.equal(supportCards.length, 3, 'Trois cartes institutionnelles');
  const supportDescriptions = [spec.common.siteSupport.resourceDescription, spec.common.legalNoticePage.sections.externalContent.p3, spec.common.comite.intro.lead];
  supportCards.forEach(([card, body], index) => {
    assert.match(body, /<h3\b/); assert.match(body, /<a\b/);
    assert.equal(textContent(/<p>([\s\S]*?)<\/p>/.exec(body)?.[1] ?? ''), supportDescriptions[index]);
    assert.ok(attr(card, 'aria-labelledby'));
  });
  validateBlogBreadcrumb(html, spec);
  if (spec.kind === 'article') {
    assert.doesNotMatch(html, /__ASTRO_IMAGE_/);
    const keyPoints = /<aside\b[^>]*class="blog-key-points[^>]*>([\s\S]*?)<\/aside>/.exec(html)?.[1] ?? '';
    assert.deepEqual([...keyPoints.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => textContent(m[1])), spec.article.data.keyPoints);
    assert.ok(textContent(keyPoints).includes(spec.common.blog.keyPoints));
    assert.ok(html.indexOf('data-blog-introduction') < html.indexOf('blog-key-points-title') || !html.includes('data-blog-introduction'));
    assert.ok(html.indexOf('blog-key-points-title') < html.indexOf('data-blog-body'));
    const articleMain = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? '';
    assert.doesNotMatch(articleMain, /blog-article-categories|id="blog-share-url"|<input\b/);
    const rebound = /<section\b[^>]*class="blog-rebound[^>]*>([\s\S]*?)<\/section>/.exec(articleMain)?.[1] ?? '';
    assert.equal(textContent(/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(rebound)?.[1] ?? ''), spec.common.blog.rebound);
    const actions = [...rebound.matchAll(/<(a|button)\b[^>]*>[\s\S]*?<\/\1>/g)].map(m => m[0]);
    assert.equal(actions.length, 2, 'Deux actions seulement après le Markdown');
    assert.equal(textContent(actions[0]), spec.common.blog.another);
    assert.equal(attr(actions[0], 'href'), spec.other ? `/${spec.lang}/blog/${spec.other.data.slug}/` : `/${spec.lang}/blog/`);
    assert.equal(attr(actions[1], 'aria-label'), spec.common.blog.share);
    assert.equal(textContent(/<span class="blog-share-label"[^>]*>([\s\S]*?)<\/span>/.exec(actions[1])?.[1] ?? ''), spec.common.blog.share);
    assert.equal(textContent(/<span class="blog-share-confirmation"[^>]*>([\s\S]*?)<\/span>/.exec(actions[1])?.[1] ?? ''), spec.common.blog.copied.replace(/\.$/, ''));
    assert.equal(attr(actions[1], 'data-url'), origin + spec.route);
    assert.equal(attr(actions[1], 'data-success'), spec.common.blog.copied);
    assert.equal(attr(actions[1], 'data-error'), spec.common.blog.copyError);
    assert.match(rebound, /id="blog-copy-status" role="status" aria-atomic="true"/);
    assert.ok(html.indexOf('data-blog-body') < html.indexOf('id="blog-rebound-title"'));
  } else {
    const cards = [...html.matchAll(/<article\b[^>]*data-blog-card="([^"]*)"[^>]*>/g)];
    assert.deepEqual(cards.map(m => m[1]), [...(spec.hero ? [spec.hero] : []), ...spec.articles].map(a => a.data.slug));
    const hero = cards.filter(m => attr(m[0], 'data-blog-hero') === 'true');
    assert.deepEqual(hero.map(m => m[1]), spec.hero ? [spec.hero.data.slug] : []);
    assert.ok(cards.length - hero.length <= 9, 'Neuf cartes maximum hors hero');
    assert.equal(html.includes('data-blog-empty'), spec.articles.length === 0);
    assert.equal(html.includes('class="blog-pagination"'), spec.total > 1);
    const main = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? '';
    assert.ok(!textContent(main).includes(spec.common.blog.title), 'Introduction générique supprimée du contenu visible');
    assert.doesNotMatch(main, /id="blog-categories-title"/);
    assert.match(main, /id="blog-articles-title"/);
    assert.equal(textContent(/<h[12][^>]*id="blog-articles-title"[^>]*>([\s\S]*?)<\/h[12]>/.exec(main)?.[1] ?? ''), spec.common.blog.articles);
    const select = /<select\b[^>]*id="blog-category"[^>]*>([\s\S]*?)<\/select>/.exec(main);
    assert.ok(select, 'Sélecteur natif de catégories');
    assert.match(main, /<label[^>]*for="blog-category"/);
    const options = [...select[1].matchAll(/<option\b[^>]*>[\s\S]*?<\/option>/g)].map(m => m[0]);
    assert.deepEqual(options.map(o => attr(o, 'value')), [`/${spec.lang}/blog/`, ...Object.keys(spec.common.blog.categories).map(c => `/${spec.lang}/blog/category/${c}/`)]);
    assert.deepEqual(options.map(textContent), [spec.common.blog.allCategories, ...Object.values(spec.common.blog.categories)]);
    assert.deepEqual(options.filter(o => /\sselected(?:[\s=>])/.test(o)).map(o => attr(o, 'value')), [spec.category ? `/${spec.lang}/blog/category/${spec.category}/` : `/${spec.lang}/blog/`]);
    const markupCards = [...main.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
    markupCards.forEach(([markup, body]) => {
      const cardAnchors = [...body.matchAll(/<a\b[^>]*>/g)].map(m => m[0]);
      assert.equal(cardAnchors.length, 1, 'Un seul lien par carte ou hero');
      if (attr(markup, 'data-blog-hero') === 'true') {
        assert.match(body, /<h1\b/);
        assert.ok(textContent(body).includes(spec.common.blog.readFull));
      } else {
        assert.ok(attr(cardAnchors[0], 'aria-labelledby'));
        assert.doesNotMatch(body, /class="blog-read"/);
        assert.ok(body.indexOf('blog-card__title') < body.indexOf('blog-meta'));
        const article = spec.articles.find(a => a.data.slug === attr(markup, 'data-blog-card'));
        assert.ok(article);
        assert.equal(attr(cardAnchors[0], 'href'), `/${spec.lang}/blog/${article.data.slug}/`);
        const heading = /<h[23]\b[^>]*class="blog-card__title"[^>]*>([\s\S]*?)<\/h[23]>/.exec(body);
        assert.ok(heading);
        assert.equal(attr(heading[0], 'id'), attr(cardAnchors[0], 'aria-labelledby'));
        assert.equal(textContent(heading[1]), article.data.title);
        const chevron = /<svg\b[^>]*class="blog-card__chevron"[^>]*>[\s\S]*?<\/svg>/.exec(heading[1])?.[0] ?? '';
        assert.equal(attr(chevron, 'aria-hidden'), 'true');
        assert.equal(attr(chevron, 'focusable'), 'false');
        assert.match(chevron, /<path\b/);
        const paragraphs = [...body.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/g)].map(m => m[0]);
        assert.equal(paragraphs.length, 1, 'La carte ordinaire ne contient que les métadonnées, sans description');
        assert.equal(attr(paragraphs[0], 'class'), 'blog-meta');
        assert.equal(attr(paragraphs[0], 'datetime'), article.data.date);
        const date = new Intl.DateTimeFormat(spec.lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(article.data.date));
        assert.equal(textContent(paragraphs[0]), `${date} · ${spec.common.blog.minutes.replace('{{count}}', String(readingMinutes(article.body ?? '')))}`);
      }
    });
    if (spec.hero) assert.ok(html.indexOf('data-blog-hero') < html.indexOf('id="blog-articles-title"'));
    if (spec.total > 1) {
      const pagination = /<nav class="blog-pagination"[^>]*>([\s\S]*?)<\/nav>/.exec(main)?.[1] ?? '';
      const numbered = [...pagination.matchAll(/<(a|span)\b[^>]*>(\d+)<\/\1>/g)];
      assert.equal(numbered.length, spec.total);
      numbered.forEach(([markup, , number]) => assert.equal(attr(markup, 'aria-label'), spec.common.blog.page.replace('{{number}}', number)));
      assert.equal(numbered.filter(([m]) => attr(m, 'aria-current') === 'page').length, 1);
    }
    assert.doesNotMatch(html, /href="[^\"]*\/page\/1\/"/);
    if (spec.page > 1) assert.ok(anchors.some(a => attr(a, 'rel') === 'prev'));
    if (spec.page < spec.total) assert.ok(anchors.some(a => attr(a, 'rel') === 'next'));
    for (const category of Object.keys(spec.common.blog.categories)) assert.ok(anchors.some(a => attr(a, 'href') === `/${spec.lang}/blog/category/${category}/`));
  }
}

export function checkBlogDist(dist = 'dist', base = 'src/content/blog') {
  const expected = blogExpectations(base);
  const routes = new Set(expected.map(spec => spec.route));
  const sitemap = fs.readdirSync(dist).filter(f => /^sitemap-\d+\.xml$/.test(f)).map(f => fs.readFileSync(path.join(dist, f), 'utf8')).join('');
  for (const spec of expected) {
    const html = fs.readFileSync(path.join(dist, spec.route, 'index.html'), 'utf8');
    try { validateBlogHtml(html, spec); } catch (error) { throw new Error(`${spec.route}: ${error.message}`, { cause: error }); }
    assert.ok(sitemap.includes(`<loc>${origin}${spec.route}</loc>`), `Sitemap absent : ${spec.route}`);
    for (const [anchor] of html.matchAll(/<a\b[^>]*>/g)) {
      const href = attr(anchor, 'href');
      if (/^\/(fr|en|it)\/blog\//.test(href)) assert.ok(routes.has(href), `Destination blog inexistante : ${href}`);
    }
    if (spec.kind === 'article' && spec.article.body.includes('./image.png')) {
      const body = /data-blog-body[^>]*>([\s\S]*?)<\/div>/.exec(html)?.[1] ?? '';
      const image = /<img\b[^>]*>/.exec(body)?.[0] ?? '';
      const src = attr(image, 'src');
      assert.ok(src.startsWith('/_astro/'), 'Image Markdown locale rendue par Astro');
      assert.ok(fs.existsSync(path.join(dist, src)), `Image générée absente : ${src}`);
      assert.equal(attr(image, 'alt'), 'La Formation pour tous');
    }
    const withoutCanonical = html.replace(/<link\b[^>]*rel="canonical"[^>]*>/, '');
    assert.throws(() => validateBlogHtml(withoutCanonical, spec));
    assert.throws(() => validateBlogHtml(html.replace('</head>', '<link rel="alternate" hreflang="de" href="/de/blog/"> </head>'), spec));
  }
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  for (const lang of ['fr', 'en', 'it']) {
    const actual = walk(path.join(dist, lang, 'blog')).filter(f => f.endsWith('.html')).map(f => '/' + path.relative(dist, path.dirname(f)).split(path.sep).join('/') + '/');
    assert.deepEqual(actual.sort(), expected.filter(s => s.lang === lang).map(s => s.route).sort());
  }
  console.log(`Blog HTML : ${expected.length} routes, SEO, langues, shell, catégories, articles, pagination et mutations vérifiés.`);
  return expected;
}
