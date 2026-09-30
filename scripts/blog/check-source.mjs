import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseBlogMarkdown, readBlogCorpus } from '../../src/lib/blog-source.ts';
import { categoryIds } from '../../src/lib/blog-model.ts';
const source = `---\ntitle: Exemple\ndescription: Une description\ndate: 2026-09-27\nslug: exemple\nlang: fr\ncategories: [formation]\ntags: [test]\nkeyPoints: [Essentiel]\n---\nUne introduction.\n\n## Suite\n\nUn corps.`;
assert.equal(parseBlogMarkdown(source, 'test').data.date, '2026-09-27T00:00:00.000Z');
assert.throws(() => parseBlogMarkdown(source.replace('2026-09-27', '2026-02-30'), 'test'), /date YAML invalide/);
assert.throws(() => parseBlogMarkdown('Sans frontmatter', 'test'), /YAML requis/);
assert.throws(() => parseBlogMarkdown(source.replace('categories: [formation]', 'categories: [inconnue]'), 'test'));
assert.throws(() => parseBlogMarkdown(source.replace('keyPoints: [Essentiel]', 'keyPoints: []'), 'test'));
for (const lang of ['fr', 'en', 'it']) {
  const common = JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}/common.json`, 'utf8'));
  assert.deepEqual(Object.keys(common.blog.categories).sort(), [...categoryIds].sort());
  for (const value of Object.values(common.blog.categories)) assert.ok(value.trim());
}
const articles = readBlogCorpus();
const apache = fs.readFileSync('public/.htaccess', 'utf8');
assert.doesNotMatch(apache, /^RewriteRule[^\r\n]* \/blog\/\$1\/blog\//m, 'Aucune résolution interne Jekyll');
assert.match(apache, /RewriteCond %\{THE_REQUEST\}[^\r\n]*\r?\nRewriteRule \^\(fr\|en\|it\)\/blog\/\(\.\*\)index/, 'Protection contre une redirection de la résolution interne');
assert.match(apache, /RewriteCond %\{THE_REQUEST\}[^\r\n]*\r?\nRewriteRule \^\(fr\|en\|it\)\/blog\/\(\.\+\[\^\/\]\)/, 'Slash conditionné à la requête externe');
console.log(`Blog sources : ${articles.length} articles éditoriaux, parsing YAML, dates calendaires et catégories FR/EN/IT vérifiés.`);
