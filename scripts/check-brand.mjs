import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const official = 'La Formation pour tous';
const variants = text => [...text.matchAll(/la formation pour tous/gi)]
  .filter(match => match[0] !== official);
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});
const errors = [];
function inspect(text, location) {
  for (const match of variants(text)) errors.push(`${location}: ${match[0]}`);
}
function inspectJson(value, location) {
  if (typeof value === 'string') inspect(value, location);
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) inspectJson(child, `${location}.${key}`);
  }
}
for (const file of walk('src/i18n/locales').filter(file => file.endsWith('.json'))) {
  inspectJson(JSON.parse(fs.readFileSync(file, 'utf8')), file);
}
for (const file of walk('src/content').filter(file => /\.(json|md)$/.test(file))) {
  const source = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.json')) inspectJson(JSON.parse(source), file);
  else {
    // Code examples are technical quotations, not brand copy. Documentary history
    // and test fixtures are outside this active editorial corpus.
    inspect(source.replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[^\n]*$/gm, '')
      .replace(/`[^`\n]+`/g, ''), file);
  }
}
assert.deepEqual(variants(official), []);
assert.equal(variants('La Formation pour ' + 'Tous').length, 1);
assert.equal(variants('La Formation ' + 'Pour Tous').length, 1);
assert.equal(variants('La formation pour ' + 'tous').length, 1);
assert.equal(variants('La Formation pour tous dans une phrase.').length, 0);
assert.deepEqual(errors, [], `Graphie de marque incorrecte :\n${errors.join('\n')}`);
console.log('Marque : catalogues i18n et corpus éditorial JSON/Markdown conformes ; variantes de casse rejetées.');
