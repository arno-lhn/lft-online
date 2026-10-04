import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { prepareFixtures } from './prepare-fixtures.mjs';
import { checkBlogDist, validateBlogHtml } from './check-html.mjs';

// Internal regression harness only. Copy production sources without editorial
// blog content; use the unchanged loader against synthetic Markdown in that copy.
// No environment switch can redirect the normal production build.
const repository = process.cwd();
const testRoot = path.resolve('.blog-test');
fs.mkdirSync(testRoot, { recursive: true });
const workspace = fs.mkdtempSync(path.join(testRoot, 'workspace-'));
const fixtureContent = path.join(workspace, 'src/content/blog');
try {
  fs.cpSync('src', path.join(workspace, 'src'), { recursive: true,
    filter: source => path.resolve(source) !== path.resolve('src/content/blog') });
  fs.copyFileSync('tsconfig.json', path.join(workspace, 'tsconfig.json'));
  fs.writeFileSync(path.join(workspace, 'astro.config.mjs'),
    'import base from ' + JSON.stringify(pathToFileURL(path.resolve('astro.config.mjs')).href) + ';\n' +
    'export default { ...base, ...' + JSON.stringify({
      root: workspace,
      publicDir: path.resolve('public'),
      outDir: path.join(testRoot, 'dist'),
      cacheDir: path.join(workspace, 'cache'),
    }) + ' };\n');
prepareFixtures(fixtureContent);
const build = (log) => {
  const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--config', path.relative(repository, path.join(workspace, 'astro.config.mjs')).split(path.sep).join('/')], {
    encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
  });
  fs.writeFileSync(`.blog-test/${log}.log`, (result.stdout ?? '') + (result.stderr ?? ''));
  if (result.error) throw result.error;
  return result;
};
const invalid = path.join(fixtureContent, 'fr/invalid.md');
const sample = fs.readFileSync(path.join(fixtureContent, 'fr/01.md'), 'utf8');
try {
  fs.writeFileSync(invalid, sample.replace('2026-09-01', '2026-02-30'));
  const date = build('invalid-date');
  assert.notEqual(date.status, 0, 'Le build doit rejeter une date YAML invalide');
  assert.match(date.stdout + date.stderr, /date YAML invalide/);
  console.log('Build négatif : date YAML invalide rejetée.');
  fs.writeFileSync(invalid, sample);
  const duplicate = build('duplicate');
  assert.notEqual(duplicate.status, 0, 'Le build doit rejeter deux fichiers à même URL');
  assert.match(duplicate.stdout + duplicate.stderr, /Collision blog/);
  console.log('Build négatif : collision de slugs rejetée.');
} finally {
  if (fs.existsSync(invalid)) fs.unlinkSync(invalid);
}
const result = build('build');
assert.equal(result.status, 0, result.stdout + result.stderr);
const expected = checkBlogDist('.blog-test/dist', fixtureContent);
const spec = expected.find(s => s.route === '/fr/blog/');
const html = fs.readFileSync('.blog-test/dist/fr/blog/index.html', 'utf8');
const heroMarkup = page => /<article\b[^>]*data-blog-hero="true"[^>]*>[\s\S]*?<\/article>/.exec(page)?.[0];
for (const category of ['formation', 'securite']) {
  const route = `/fr/blog/category/${category}/`;
  const categorySpec = expected.find(s => s.route === route);
  const categoryHtml = fs.readFileSync(`.blog-test/dist${route}index.html`, 'utf8');
  assert.equal(heroMarkup(categoryHtml), heroMarkup(html), 'Hero identique même avec catégorie vide');
  assert.throws(() => validateBlogHtml(categoryHtml.replace('data-blog-hero="true"', ''), categorySpec));
}
assert.equal((html.match(/class="blog-card"/g) ?? []).length, 9);
assert.throws(() => validateBlogHtml(html.replace(/<article class="blog-card"[\s\S]*?<\/article>/, ''), spec));
assert.throws(() => validateBlogHtml(html.replace('data-blog-hero="true"', ''), spec));
assert.throws(() => validateBlogHtml(html.replace('data-blog-card="recette-26"', 'data-blog-card="recette-01"'), spec));
for (const [name, changed] of [
  ['sélecteur absent', html.replace('id="blog-category"', 'id="wrong-category"')],
  ['destination catégorie erronée', html.replace('value="/fr/blog/category/formation/"', 'value="/en/blog/category/formation/"')],
  ['pagination sans nom accessible', html.replace('aria-label="Page 2"', '')],
  ['description réintroduite dans une carte', html.replace(/(<a class="blog-card__link"[^>]*>)/, '$1<p>Résumé indésirable</p>')],
  ['chevron exposé aux technologies d’assistance', html.replace(/(<svg class="blog-card__chevron"[^>]*?)aria-hidden="true"/, '$1aria-hidden="false"')],
  ['métadonnées de carte absentes', html.replace(/(<a class="blog-card__link"[^>]*>[\s\S]*?)<p class="blog-meta">[\s\S]*?<\/p>/, '$1')],
  ['carte institutionnelle absente', html.replace('class="site-support__card"', 'class="wrong-card"')],
]) {
  assert.notEqual(changed, html, name);
  assert.throws(() => validateBlogHtml(changed, spec), undefined, name);
}
const article = expected.find(s => s.route === '/fr/blog/recette-26/');
const articleHtml = fs.readFileSync('.blog-test/dist/fr/blog/recette-26/index.html', 'utf8');
assert.throws(() => validateBlogHtml(articleHtml.replace('"position":3', '"position":4'), article));
assert.throws(() => validateBlogHtml(articleHtml.replace('data-blog-other href="/fr/blog/recette-25/"', 'data-blog-other href="/en/blog/recette-01/"'), article));
console.log('Fixtures : build réussi ; hero, tri, JSON-LD et rebond erronés rejetés.');

for (const [name, changed] of [
  ['partage incorrect', articleHtml.replace('data-url="https://formation-pour-tous.fr/fr/blog/recette-26/"', 'data-url="https://example.com/"')],
  ['annonce inaccessible', articleHtml.replace('role="status"', 'role="none"')],
  ['catégories réintroduites', articleHtml.replace('data-blog-body', 'class="blog-article-categories" data-blog-body')],
  ['action supplémentaire', articleHtml.replace('id="blog-rebound-title">', 'id="blog-rebound-title"><a href="/fr/ressources">Ressources</a>')],
]) {
  assert.notEqual(changed, articleHtml, name);
  assert.throws(() => validateBlogHtml(changed, article), undefined, name);
}
console.log('Article : URL de partage erronée, annonce inaccessible, catégories et action supplémentaire rejetées.');

// Execute the actual article handler with controlled clipboard outcomes.
// These checks complement real-browser activation; they do not certify AT output.
const source = fs.readFileSync('src/components/blog/BlogArticle.astro', 'utf8');
const script = /<script>([\s\S]*?)<\/script>/.exec(source)?.[1];
assert.ok(script);
const javascript = ts.transpileModule(script, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
for (const outcome of ['success', 'denied', 'unavailable']) {
  let handler;
  const writes = [];
  const messages = [];
  const timers = new Map();
  let timerId = 0;
  const copy = {
    dataset: { url: 'https://formation-pour-tous.fr/fr/blog/recette-26/', label: 'Partager cet article', success: 'Lien copié, prêt pour le partage.', error: 'Copie impossible.' },
    setAttribute: (name, value) => { assert.equal(name, 'aria-label'); copy.label = value; },
    addEventListener: (event, callback) => { assert.equal(event, 'click'); handler = callback; },
  };
  const status = { set textContent(value) { messages.push(value); } };
  vm.runInNewContext(javascript, {
    setTimeout: (callback, delay) => { assert.equal(delay, 3000); timers.set(++timerId, callback); return timerId; },
    clearTimeout: id => timers.delete(id),
    document: { querySelector: selector => selector === '[data-blog-copy]' ? copy : status },
    navigator: outcome === 'unavailable' ? {} : { clipboard: { writeText: async value => {
      writes.push(value);
      if (outcome === 'denied') throw new Error('NotAllowedError');
    } } },
  });
  assert.equal(typeof handler, 'function');
  await handler();
  await handler();
  assert.deepEqual(writes, outcome === 'unavailable' ? [] : [copy.dataset.url, copy.dataset.url]);
  const message = outcome === 'success' ? copy.dataset.success : copy.dataset.error;
  assert.deepEqual(messages, ['', message, '', message], 'Résultat annoncé après chaque tentative');
  assert.equal(copy.dataset.copied, outcome === 'success' ? 'true' : undefined);
  assert.equal(copy.label, outcome === 'success' ? 'Lien copié, prêt pour le partage' : copy.dataset.label);
  assert.equal(timers.size, outcome === 'success' ? 1 : 0, 'Un seul retour différé après clics répétés');
  for (const callback of timers.values()) callback();
  assert.equal(copy.dataset.copied, undefined);
  assert.equal(copy.label, copy.dataset.label, 'Libellé initial rétabli');
}
console.log('Partage : copie canonique répétée, refus et API indisponible vérifiés.');

} finally {
  // Only the mkdtemp workspace owned by this run is removed, never the repository.
  assert.equal(path.dirname(path.resolve(workspace)), testRoot);
  assert.ok(path.basename(workspace).startsWith('workspace-'));
  fs.rmSync(workspace, { recursive: true, force: true });
}
