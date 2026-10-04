// Audit statique borné : ne remplace pas mod_rewrite ni une validation HTTP Apache.
// Exécuter depuis la racine : node docs/audits/url-continuity-2026-10-04/audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const folder = 'docs/audits/url-continuity-2026-10-04';
const origin = 'https://formation-pour-tous.fr';
const raw = fs.readFileSync(`${folder}/production-sitemap.xml`);
const xml = raw.toString('utf8');
assert.match(xml, /<urlset\b/);
assert.doesNotMatch(xml, /<sitemapindex\b/);
const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const locs = source => [...source.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m => decode(m[1].trim()));
const production = locs(xml);
assert.equal(new Set(production).size, production.length, 'URL dupliquée dans le sitemap sauvegardé');
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const pages = walk('dist').filter(f => f.endsWith('.html')).map(f => '/' + path.relative('dist', f).split(path.sep).join('/'));
const fileFor = pathname => {
  const direct = pathname === '/' ? '/index.html' : pathname;
  if (fs.existsSync('dist' + direct) && fs.statSync('dist' + direct).isFile()) return direct;
  const index = pathname.replace(/\/$/, '') + '/index.html';
  return pages.includes(index) ? index : null;
};
const htaccess = fs.readFileSync('public/.htaccess', 'utf8');
assert.equal(fs.readFileSync('dist/.htaccess', 'utf8'), htaccess, 'Build non synchronisé avec .htaccess');
const rules = [];
let conditions = [];
htaccess.split(/\r?\n/).forEach((line, i) => {
  const condition = /^RewriteCond\s+(\S+)\s+(\S+)(?:\s+\[([^\]]+)\])?/.exec(line);
  if (condition) conditions.push({ variable: condition[1], pattern: condition[2], flags: condition[3] ?? '' });
  const rule = /^RewriteRule\s+(\S+)\s+(\S+)(?:\s+\[([^\]]+)\])?/.exec(line);
  if (rule) {
    rules.push({ pattern: rule[1], target: rule[2], flags: rule[3] ?? '', conditions, line: i + 1 });
    conditions = [];
  }
});
const redirects = rules.filter(r => /(?:R=301|redirect=301)/i.test(r.flags));
function nextRedirect(url) {
  const values = { '%{HTTP_HOST}': url.host, '%{REQUEST_URI}': url.pathname,
    '%{HTTPS}': url.protocol === 'https:' ? 'on' : 'off',
    '%{HTTP:X-Forwarded-Proto}': url.protocol.slice(0, -1),
    '%{THE_REQUEST}': `GET ${url.pathname}${url.search} HTTP/1.1`,
    '%{DOCUMENT_ROOT}': path.resolve('dist') };
  for (const rule of redirects) {
    const match = new RegExp(rule.pattern, /NC/i.test(rule.flags) ? 'i' : '').exec(url.pathname.slice(1));
    if (!match) continue;
    if (!rule.conditions.every(c => {
      const input = c.variable.replace(/%\{[^}]+\}/g, name => {
        assert.ok(Object.hasOwn(values, name), `Condition non prise en charge : ${name}`);
        return values[name];
      }).replace(/\$(\d+)/g, (_, n) => match[Number(n)] ?? '');
      if (c.pattern === '-f') return fs.existsSync(input) && fs.statSync(input).isFile();
      const negate = c.pattern.startsWith('!');
      const result = new RegExp(negate ? c.pattern.slice(1) : c.pattern, /NC/i.test(c.flags) ? 'i' : '').test(input);
      return negate ? !result : result;
    })) continue;
    let destination = rule.target.replace(/\$(\d+)/g, (_, n) => match[Number(n)] ?? '');
    destination = destination.replace(/%\{[^}]+\}/g, name => values[name]);
    const target = new URL(destination, url);
    if (!target.search) target.search = url.search;
    return { url: target, line: rule.line };
  }
  return null;
}
function inspect(old) {
  let url = new URL(old, origin);
  const seen = new Set([url.href]);
  const chain = [];
  let loop = false;
  for (let i = 0; i < 12; i++) {
    const next = nextRedirect(url);
    if (!next) break;
    chain.push(`L${next.line}: ${url.pathname} → ${next.url.href}`);
    url = next.url;
    if (seen.has(url.href)) { loop = true; break; }
    seen.add(url.href);
  }
  const generated = url.origin === origin && !!fileFor(url.pathname);
  const anomaly = [loop ? 'Boucle' : '', !generated ? 'Destination absente' : '', chain.length > 1 ? `${chain.length} sauts (chaîne)` : ''].filter(Boolean).join(' ; ') || '—';
  return { old, state: chain.length ? 'redirigée (301 prévu)' : 'conservée', final: url.href, generated, anomaly, chain };
}
const coverage = production.map(inspect);
const preserved = coverage.filter(r => r.state === 'conservée' && r.generated).length;
const redirected = coverage.filter(r => r.state !== 'conservée' && r.generated).length;
const anomalies = coverage.filter(r => r.anomaly !== '—');
const puck = { en: '/en/sheet/unlock-your-phone-with-a-puk-code', it: '/it/scheda/sbloccare-il-telefono-con-un-codice-puk' };
for (const [lang, destination] of Object.entries(puck)) {
  const old = `/${lang}/${lang === 'en' ? 'sheet' : 'scheda'}/debloquer-son-telephone-avec-un-code-puk`;
  for (const suffix of ['', '/']) {
    const result = inspect(old + suffix);
    assert.equal(result.chain.length, 1);
    assert.equal(result.final, origin + destination);
    assert.equal(result.generated, true);
    assert.equal(result.anomaly, '—');
  }
}
// Corpus initial fige : les changements de regles ne doivent pas retirer de cas.
const baseline = JSON.parse(fs.readFileSync(folder + '/historical-cases.json', 'utf8'));
assert.equal(baseline.length, 288);
const historical = baseline.map(({old, expectedFinal}) => {
  const result = inspect(old);
  assert.equal(result.final, expectedFinal, old + ' : correspondance historique');
  assert.equal(result.generated, true, old);
  assert.equal(result.chain.length, 1, old + ' : un seul saut');
  assert.equal(result.anomaly, '—', old);
  const html = fs.readFileSync('dist' + fileFor(new URL(result.final).pathname), 'utf8');
  assert.ok(html.includes(`<link rel="canonical" href="${result.final}"`), old + ' : canonical HTML');
  return result;
});
assert.equal(production.length, 146);
assert.equal(preserved, 144);
assert.equal(redirected, 2);
assert.equal(anomalies.length, 0);
const supplemental = [];
for (const lang of ['fr', 'en', 'it']) {
  for (const page of pages.filter(p => p.startsWith('/' + lang + '/blog/'))) {
    const route = page.replace(/\/index\.html$/, '/');
    for (const old of ['/blog/' + lang + '/blog/' + route.split('/blog/')[1] + 'index.html/', page, page + '/']) {
      const result = inspect(old);
      assert.equal(result.final, origin + route);
      assert.equal(result.chain.length, 1);
      assert.equal(result.generated, true);
      supplemental.push(result);
    }
  }
  for (const old of ['/blog/' + lang + '/blog/slug-inconnu-audit/', '/blog/' + lang + '/blog/slug-inconnu-audit/index.html', '/' + lang + '/blog/slug-inconnu-audit/']) {
    const result = inspect(old);
    assert.equal(result.generated, false);
    assert.equal(result.chain.length, 0);
    supplemental.push(result);
  }
}
for (const old of ['/fiche/slug-inconnu-audit', '/url-inexistante-controle-lft-20261004']) {
  const result = inspect(old);
  assert.equal(result.generated, false);
  assert.equal(result.chain.length, 0);
  supplemental.push(result);
}
for (const old of ['/sitemap.xml', '/sitemap.xml/']) {
  const result = inspect(old);
  assert.equal(result.final, origin + '/sitemap-index.xml');
  assert.equal(result.chain.length, 1);
  assert.equal(result.generated, true);
  supplemental.push(result);
}
const literalTargets = redirects.filter(r => !r.target.includes('$') && !r.target.includes('%'));
for (const rule of literalTargets) {
  const target = new URL(rule.target, origin);
  assert.equal(target.origin, origin);
  assert.ok(fileFor(target.pathname), `Destination littérale absente L${rule.line} : ${rule.target}`);
}
const genericRules = redirects.filter(r => /\$\d/.test(r.target)).map(r => `- L${r.line} : \`${r.pattern}\` → \`${r.target}\``).join('\n');
const table = rows => '| Ancienne URL | Conservée ou redirigée | Destination finale | Page générée présente | Anomalie |\n|---|---|---|---|---|\n' + rows.map(r => `| ${r.old} | ${r.state} | ${r.final} | ${r.generated ? 'oui' : 'non'} | ${r.anomaly} |`).join('\n');
fs.writeFileSync(`${folder}/coverage.md`, '# Couverture exhaustive du sitemap de production\n\n' + table(coverage) + '\n');
fs.writeFileSync(`${folder}/historical-redirects.md`, '# Redirections historiques — contrôle statique\n\nCorpus initial de 288 cas conservé dans historical-cases.json. Les lignes référencent le .htaccess final. Hypothèse : HTTPS, domaine canonique, requête externe GET. Aucune exécution Apache. Variantes avec/sans slash et index.html physiques du blog ; fiches FR dérivées du build.\n\n' + table(historical) + '\n\n## Règles génériques\n\n' + genericRules + '\n\nLes anciennes familles génériques blog et fiche ne redirigent que vers un index.html réellement présent. Les chemins inconnus testés restent sans page et sans repli.\n');
const children = locs(fs.readFileSync('dist/sitemap-index.xml', 'utf8'));
children.forEach(u => assert.ok(fs.existsSync('dist' + new URL(u).pathname)));
const currentUrls = children.flatMap(u => locs(fs.readFileSync('dist' + new URL(u).pathname, 'utf8')));
currentUrls.forEach(u => assert.ok(fileFor(new URL(u).pathname)));
fs.writeFileSync(folder + '/supplemental-checks.md', '# Contrôles complémentaires statiques\n\nLes destinations absentes des cas inconnus sont attendues : aucun repli ; statut HTTP 404 restant à vérifier.\n\n' + table(supplemental) + '\n');
const finalRobots = fs.readFileSync('dist/robots.txt', 'utf8');
assert.equal(finalRobots, fs.readFileSync('public/robots.txt', 'utf8'));
assert.match(finalRobots, /^User-agent: \*$/m);
assert.match(finalRobots, /^Allow: \/$/m);
assert.match(finalRobots, /^Sitemap: https:\/\/formation-pour-tous\.fr\/sitemap-index\.xml$/m);
const productionRobots = fs.readFileSync(`${folder}/production-robots.txt`, 'utf8');
const advertised = [...productionRobots.matchAll(/^Sitemap:\s*(\S+)/gm)].map(m => m[1]);
const summary = { source: origin + '/sitemap.xml', capturedFileMtime: fs.statSync(`${folder}/production-sitemap.xml`).mtime.toISOString(),
  sha256: crypto.createHash('sha256').update(raw).digest('hex'), sitemapKind: 'urlset',
  productionCount: production.length, preserved, redirected, anomalies: anomalies.length,
  currentSitemapCount: currentUrls.length, currentIndex: '/sitemap-index.xml', children,
  robotsGenerated: fs.existsSync('dist/robots.txt'), oldSitemapGenerated: fs.existsSync('dist/sitemap.xml'),
  productionRobotsSitemaps: advertised, finalRobotsSitemaps: [origin + "/sitemap-index.xml"], supplementalCases: supplemental.length,
  advertisedPathsPresent: fs.existsSync('dist/sitemap-index.xml'),
  historicalCases: historical.length, historicalMissing: historical.filter(r => !r.generated).length,
  literalRedirectTargetsChecked: literalTargets.length,
  historicalLoops: historical.filter(r => /Boucle/.test(r.anomaly)).length,
  historicalChains: historical.filter(r => r.chain.length > 1).length,
  htaccessSha256: crypto.createHash('sha256').update(htaccess).digest('hex') };
fs.writeFileSync(`${folder}/summary.json`, JSON.stringify(summary, null, 2) + '\n');
// Chemins physiques déduits du corpus, pas inventaire du serveur LWS.
const obsolete = new Set(['sitemap.xml']);
for (const old of [...production, ...baseline.map(c => c.old)]) {
  const url = new URL(old, origin);
  if (url.origin !== origin) continue;
  const route = url.pathname.replace(/\/$/, '');
  const file = route.endsWith('/index.html') ? route.slice(1) : route.slice(1) + '/index.html';
  if (route && !fs.existsSync('dist/' + file)) obsolete.add(file);
}
fs.writeFileSync(folder + '/obsolete-static-files.txt', [...obsolete].sort().join('\n') + '\n');
console.log(JSON.stringify(summary, null, 2));
