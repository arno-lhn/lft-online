import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dist = process.argv[2] ?? 'dist';
const catalogs = Object.fromEntries(['fr', 'en', 'it'].map(lang => [lang,
  JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}/common.json`, 'utf8'))]));
const decode = value => value.replace(/&(?:amp|lt|gt|quot|apos|#39|#x27);/g,
  entity => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'", '&#x27;': "'" })[entity]);
const text = html => decode(html.replace(/<[^>]*>/g, '')).trim();
const attr = (tag, name) => decode(new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? '');

function validate(html, institutional, lang) {
  const roots = [...html.matchAll(/<section\b[^>]*class="site-support"[^>]*>/g)];
  assert.equal(roots.length, institutional ? 1 : 0, 'Une section uniquement dans le shell institutionnel');
  const essBlocks = [...html.matchAll(/<div class="site-support__ess">([\s\S]*?)<\/div>/g)];
  assert.equal(essBlocks.length, institutional ? 1 : 0, 'ESS uniquement dans le shell institutionnel');
  assert.doesNotMatch(html, /blog-support/, 'Ancien composant blog retiré');
  if (!institutional) {
    assert.doesNotMatch(html, /id="site-support-/);
    return;
  }
  const start = roots[0].index;
  const footer = html.indexOf('<footer');
  assert.ok(html.indexOf('</main>') >= 0 && html.indexOf('</main>') < start, 'Après le contenu principal');
  assert.ok(start < footer, 'Avant le footer');
  assert.equal(attr(roots[0][0], 'aria-labelledby'), 'site-support-title');
  const section = html.slice(start, footer);
  assert.equal((html.match(/id="site-support-title"/g) ?? []).length, 1);
  const common = catalogs[lang];
  assert.ok(common, 'Langue connue');
  const socialNav = /<nav\b[^>]*class="site-footer__social"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? '';
  const tiktokLinks = [...socialNav.matchAll(/<a\b[^>]*href="https:\/\/www\.tiktok\.com\/[^"\s]*"[^>]*>/g)];
  assert.equal(tiktokLinks.length, 1, 'Un seul lien TikTok');
  const tiktok = tiktokLinks[0][0];
  assert.equal(attr(tiktok, 'href'), 'https://www.tiktok.com/@arno_lft', 'Compte officiel TikTok');
  assert.equal(attr(tiktok, 'target'), '_blank');
  assert.equal(attr(tiktok, 'rel'), 'noopener noreferrer');
  assert.equal(attr(tiktok, 'aria-label'), common.footer.social.newWindow.replace('{{name}}', 'TikTok'));
  const header = /<header\b[^>]*class="site-header"[^>]*>([\s\S]*?)<\/header>/.exec(html)?.[1] ?? '';
  const expectedLabels = ['about', 'pedagogicalCommittee', 'lftLab', 'contact', 'blog'].map(key => common.navigation[key]);
  const expectedPaths = {
    fr: ['/fr/a-propos', '/fr/comite-pedagogique', '/fr/lft-lab', '/fr/contact', '/fr/blog/'],
    en: ['/en/about', '/en/committee', '/en/lft-lab', '/en/contact', '/en/blog/'],
    it: ['/it/chi-siamo', '/it/comitato-pedagogico', '/it/lft-lab', '/it/contatto', '/it/blog/'],
  }[lang];
  assert.doesNotMatch(header, /helloasso|donation/);
  assert.equal(common.navigation.donationNewWindow, undefined, 'Ancienne traduction inutilisée retirée');
  for (const className of ['site-header__nav', 'site-header__drawer-nav']) {
    const nav = new RegExp(`<nav\\b[^>]*class="${className}"[^>]*>([\\s\\S]*?)<\\/nav>`).exec(header)?.[1] ?? '';
    const links = [...nav.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(match => match[0]);
    assert.deepEqual(links.map(text), expectedLabels, 'Ordre et libellés desktop/mobile');
    assert.deepEqual(links.map(link => attr(link, 'href')), expectedPaths, 'Destinations conservées');
  }
  const separators = [...header.matchAll(/<(?:span|div)\b[^>]*class="site-header__separator"[^>]*>/g)];
  assert.equal(separators.length, 2);
  separators.forEach(([tag]) => assert.equal(attr(tag, 'aria-hidden'), 'true'));
  const contact = header.indexOf(`href="${expectedPaths[3]}"`);
  const blog = header.indexOf(`href="${expectedPaths[4]}"`);
  assert.ok(contact < separators[0].index && separators[0].index < blog);
  assert.ok(blog < separators[1].index && separators[1].index < header.indexOf('<select'));
  assert.equal(text(/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(section)?.[1] ?? ''), common.siteSupport.supportTitle);
  const cards = [...section.matchAll(/<section class="site-support__card"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.equal(cards.length, 3);
  const ess = essBlocks[0];
  assert.ok(ess.index > start + cards[2].index && ess.index < footer, 'ESS après les trois cartes et avant le footer');
  const image = /<img\b[^>]*>/.exec(ess[1])?.[0] ?? '';
  assert.equal(attr(image, 'alt'), common.siteSupport.ess.logoAlt);
  assert.equal(text(/<p\b[^>]*>([\s\S]*?)<\/p>/.exec(ess[1])?.[1] ?? ''), common.siteSupport.ess.description);
  assert.doesNotMatch(ess[1], /<(?:a|button)\b/, 'ESS informatif sans CTA');
  const imagePath = attr(image, 'src');
  assert.match(imagePath, /^\/_astro\/logo-ess\.[\w-]+\.png$/);
  assert.ok(fs.existsSync(path.join(dist, imagePath)), 'Asset ESS résolu');
  assert.match(fs.readFileSync('src/components/SiteSupport.astro', 'utf8'),
    /<Image\s+src=\{logoEss\}/, 'Logo traité par astro:assets');
  const sourcePng = fs.readFileSync('src/assets/logo-ess.png');
  const outputPng = fs.readFileSync(path.join(dist, imagePath));
  assert.deepEqual(outputPng.subarray(0, 8), sourcePng.subarray(0, 8), 'Format PNG conservé');
  assert.equal(outputPng.readUInt32BE(16), sourcePng.readUInt32BE(16), 'Largeur intrinsèque conservée');
  assert.equal(outputPng.readUInt32BE(20), sourcePng.readUInt32BE(20), 'Hauteur intrinsèque conservée');
  assert.equal(attr(image, 'width'), attr(image, 'height'), 'Ratio carré préservé');
  if (lang === 'fr') assert.equal(common.siteSupport.ess.description,
    'La Formation pour tous relève du périmètre de l’économie sociale et solidaire (ESS), au sens de la loi du 31 juillet 2014 relative à l’économie sociale et solidaire.');
  const titles = [common.siteSupport.supportAction, common.siteSupport.sharedContent, common.siteSupport.governance];
  const descriptions = [common.siteSupport.resourceDescription, common.legalNoticePage.sections.externalContent.p3, common.comite.intro.lead];
  const actions = [common.navigation.donation, common.legalNoticePage.pageTitle, common.siteSupport.committeeAction];
  const destinations = ['https://www.helloasso.com/associations/la-formation-pour-tous/formulaires/1',
    `/${lang}/${{ fr: 'mentions-legales', en: 'legal-notice', it: 'note-legali' }[lang]}`,
    `/${lang}/${{ fr: 'comite-pedagogique', en: 'committee', it: 'comitato-pedagogico' }[lang]}`];
  cards.forEach(([markup, body], index) => {
    const heading = /<h3\b[^>]*>([\s\S]*?)<\/h3>/.exec(body);
    assert.equal(text(heading?.[1] ?? ''), titles[index]);
    assert.equal(attr(markup, 'aria-labelledby'), attr(heading?.[0] ?? '', 'id'));
    assert.equal(text(/<p\b[^>]*>([\s\S]*?)<\/p>/.exec(body)?.[1] ?? ''), descriptions[index]);
    const links = [...body.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)];
    assert.equal(links.length, 1);
    const chevron = /<svg\b[^>]*>/.exec(links[0][0])?.[0] ?? '';
    assert.equal(attr(chevron, 'aria-hidden'), 'true');
    assert.equal(attr(chevron, 'focusable'), 'false');
    assert.match(links[0][0], /<path d="m9 5 7 7-7 7"/);
    assert.equal(attr(links[0][0], 'href'), destinations[index]);
    assert.equal(text(links[0][0].replace(/<span[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, '')), actions[index]);
  });
}

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const pages = new Map();
let site = 0, app = 0;
for (const file of walk(dist).filter(file => file.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  const institutional = /class="site-header"/.test(html);
  const application = /data-app-navbar/.test(html);
  assert.ok(!(institutional && application), 'Shells distincts');
  const lang = attr(/<html\b[^>]*>/.exec(html)?.[0] ?? '', 'lang');
  try { validate(html, institutional, lang); } catch (error) { throw new Error(`${file}: ${error.message}`, { cause: error }); }
  pages.set(path.relative(dist, file).replaceAll('\\', '/'), { html, institutional, application, lang });
  if (institutional) site++;
  if (application) app++;
}

// Expectations independent of rendered shell markers on representative routes.
for (const lang of ['fr', 'en', 'it']) {
  for (const route of ['', 'blog/', { fr: 'a-propos/', en: 'about/', it: 'chi-siamo/' }[lang]]) {
    assert.equal(pages.get(`${lang}/${route}index.html`)?.institutional, true);
  }
  for (const route of [{ fr: 'ressources', en: 'resources', it: 'risorse' }[lang],
    { fr: 'explorer', en: 'explore', it: 'esplora' }[lang],
    { fr: 'resultats', en: 'results', it: 'risultati' }[lang]]) {
    assert.equal(pages.get(`${lang}/${route}/index.html`)?.application, true);
  }
}
assert.equal(pages.get('404.html')?.application, true);
const sample = pages.get('fr/index.html');
assert.throws(() => validate(sample.html.replace('class="site-support"', 'class="missing"'), true, 'fr'));
assert.throws(() => validate(sample.html.replace('</main>', '</main><section class="site-support"></section>'), true, 'fr'));
assert.throws(() => validate(sample.html.replace('class="site-support"', 'class="site-support"').replace('</main>', ''), true, 'fr'));
assert.throws(() => validate(sample.html, false, 'fr'), undefined, 'Section interdite dans une page applicative');
assert.throws(() => validate(sample.html.replace(catalogs.fr.siteSupport.supportTitle, 'Wrong language'), true, 'fr'));
assert.throws(() => validate(sample.html.replace('href="/fr/a-propos"', 'href="https://www.helloasso.com/"'), true, 'fr'));
assert.throws(() => validate(sample.html.replace('class="site-header__separator"', 'class="missing"'), true, 'fr'));
assert.throws(() => validate(sample.html.replace('href="/fr/blog/"', 'href="/fr/contact"'), true, 'fr'));
assert.throws(() => validate(sample.html.replace('https://www.tiktok.com/@arno_lft', 'https://www.tiktok.com/@wrong'), true, 'fr'));
console.log(`Shell : ${site} pages institutionnelles avec une section, ${app} pages applicatives sans section ; FR/EN/IT, ordre, contenu, navigation desktop/mobile, TikTok et 9 mutations vérifiés.`);
