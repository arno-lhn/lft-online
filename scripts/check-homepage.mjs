import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { decode, attr } from './blog/check-html.mjs';

const text = html => decode(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const reference = fs.readFileSync('scripts/fixtures/homepage-fr.md', 'utf8').trim()
  .split(/\r?\n\s*\r?\n/).filter(block => block !== '---')
  .map(block => block.replace(/^#{1,3} /, '').replace(/^\*\*|\*\*$/g, ''));
const routes = {
  fr: ['/fr/ressources', '/fr/comite-pedagogique', '/fr/ressources', '/fr/blog/', '/fr/lft-lab', '/fr/contact'],
  en: ['/en/resources', '/en/committee', '/en/resources', '/en/blog/', '/en/lft-lab', '/en/contact'],
  it: ['/it/risorse', '/it/comitato-pedagogico', '/it/risorse', '/it/blog/', '/it/lft-lab', '/it/contatto'],
};
const principleIds = ['access', 'accessibility', 'field', 'pedagogy', 'experimentation', 'sharing'];
const entryIds = ['use', 'understand', 'experiment'];
function editorial(t) {
  return [t.hero.title, t.hero.subtitle, t.hero.cta, t.hero.note,
    t.approach.title, t.approach.introduction,
    ...principleIds.flatMap(id => [t.approach.principles[id].title, t.approach.principles[id].description]),
    t.field.title, ...t.field.paragraphs, t.field.cta, t.entryPoints.title,
    ...entryIds.flatMap(id => Object.values(t.entryPoints.items[id])), t.contact.text, t.contact.cta];
}
function validate(html, t, lang) {
  assert.equal(attr(/<html\b[^>]*>/.exec(html)?.[0] ?? '', 'lang'), lang);
  const main = /<main\b[^>]*id="main-content"[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1];
  assert.ok(main, 'Contenu principal présent');
  assert.equal((main.match(/<h1\b/g) ?? []).length, 1);
  assert.deepEqual([...main.matchAll(/data-home-section="([^"]+)"/g)].map(m => m[1]), ['hero', 'approach', 'field', 'entries', 'contact']);
  assert.deepEqual([...main.matchAll(/data-home-principle="([^"]+)"/g)].map(m => m[1]), principleIds);
  assert.deepEqual([...main.matchAll(/data-home-entry="([^"]+)"/g)].map(m => m[1]), entryIds);
  assert.deepEqual([...main.matchAll(/<(h[123]|p|a)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => text(m[2])), editorial(t));
  assert.deepEqual([...main.matchAll(/<a\b[^>]*>/g)].map(m => attr(m[0], 'href')), routes[lang]);
  assert.equal((main.match(/class="home-hero__cta"/g) ?? []).length, 1);
  const secondaryActions = [...main.matchAll(/<a\b[^>]*class="home-link"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(secondaryActions.length, 5);
  for (const [, body] of secondaryActions) {
    assert.match(body, /<span\b[^>]*class="home-link__label"[^>]*>/);
    const icon = /<svg\b[^>]*>/.exec(body)?.[0] ?? '';
    assert.equal(attr(icon, 'aria-hidden'), 'true');
    assert.equal(attr(icon, 'focusable'), 'false');
    assert.match(body, /<path d="m9 5 7 7-7 7"/);
  }
  assert.doesNotMatch(main, /site-support|data-app-navbar/);
  assert.equal((html.match(/class="site-support"/g) ?? []).length, 1);
  assert.ok(html.indexOf('<header') < html.indexOf('<main'));
  assert.ok(html.indexOf('</main>') < html.indexOf('class="site-support"'));
  assert.ok(html.indexOf('class="site-support"') < html.indexOf('<footer'));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'IDs uniques');
  for (const [, id] of main.matchAll(/aria-labelledby="([^"]+)"/g)) assert.ok(ids.includes(id));
}
for (const lang of Object.keys(routes)) {
  const c = JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}/common.json`, 'utf8'));
  assert.deepEqual(Object.keys(c.homepage), ['hero', 'approach', 'field', 'entryPoints', 'contact', 'seo']);
  if (lang === 'fr') assert.deepEqual(editorial(c.homepage), reference, 'Français identique au wording validé');
  // Original values independently retained in Git: a migration must not rewrite the shell.
  const original = JSON.parse(execFileSync('git', ['show', `HEAD:src/i18n/locales/${lang}/common.json`], { encoding: 'utf8' }));
  assert.equal(c.siteSupport.resourceDescription, original.siteSupport.resourceDescription ?? original.homepage.mission.description1);
  assert.equal(c.siteSupport.committeeAction, original.siteSupport.committeeAction ?? original.homepage.committee.cta);
  for (const route of routes[lang]) assert.ok(fs.existsSync(`dist${route.replace(/\/$/, '')}/index.html`), route);
  const html = fs.readFileSync(`dist/${lang}/index.html`, 'utf8');
  validate(html, c.homepage, lang);
  // Negative witnesses: a missing section, wrong link, altered text or duplicate support must fail.
  const mutations = [
    html.replace('data-home-section="field"', 'data-home-section="missing"'),
    html.replace(`href="${routes[lang][0]}"`, 'href="/wrong"'),
    html.replace(c.homepage.hero.subtitle, 'INVALID'),
    html.replace('</main>', '</main><section class="site-support"></section>'),
  ];
  for (const mutation of mutations) {
    assert.notEqual(mutation, html);
    assert.throws(() => validate(mutation, c.homepage, lang));
  }
}
for (const file of ['src/components/SiteSupport.astro', 'scripts/check-site-shell.mjs', 'scripts/blog/check-html.mjs']) {
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /homepage\.(mission|committee)/);
}
console.log('Homepage FR/EN/IT : structure, référence FR, CTA, migration du soutien et 12 mutations vérifiés.');
