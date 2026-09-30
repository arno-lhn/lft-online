import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { blogExpectations } from './blog/expected.mjs';
import { validateBlogBreadcrumb } from './blog/check-html.mjs';

// Run after a fresh build. Expectations come from the approved product scope,
// independently of the component and its integration points.
const origin = "https://formation-pour-tous.fr";
const pages = [
  [["a-propos", "about", "chi-siamo"], "navigation.about", "about-hero"],
  [["comite-pedagogique", "committee", "comitato-pedagogico"], "navigation.pedagogicalCommittee", "committee-hero"],
  [["lft-lab", "lft-lab", "lft-lab"], "navigation.lftLab", "lab-hero"],
  [["contact", "contact", "contatto"], "contactPage.title", "contact-hero"],
  [["accessibilite", "accessibility", "accessibilita"], "accessibilityPage.title", "legal-page__header"],
  [["mentions-legales", "legal-notice", "note-legali"], "legalNoticePage.title", "legal-page__header"],
  [["conditions-utilisation", "terms", "termini-di-utilizzo"], "termsPage.title", "legal-page__header"],
  [["politique-de-confidentialite", "privacy", "privacy"], "privacyPolicyPage.title", "legal-page__header"],
];
const expected = new Map();
for (const [index, locale] of ["fr", "en", "it"].entries()) {
  const common = JSON.parse(fs.readFileSync(`src/i18n/locales/${locale}/common.json`, "utf8"));
  for (const [slugs, key, container] of pages) {
    expected.set(`/${locale}/${slugs[index]}`, {
      home: common.navigation.home,
      name: key.split(".").reduce((value, part) => value[part], common),
      locale,
      container,
      aria: { fr: "Fil d’Ariane", en: "Breadcrumb", it: "Percorso di navigazione" }[locale],
    });
  }
}

const decode = (text) => text.replace(/&(?:amp|lt|gt|quot|apos|#39|#x27);/g, (entity) => ({
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#39;": "'", "&#x27;": "'",
})[entity]);
const text = (html) => decode(html.replace(/<[^>]*>/g, "")).trim();
const attr = (tag, name) => decode(tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "");
const hasClass = (tag, name) => attr(tag, "class").split(/\s+/).includes(name);

function validate(html, route, spec) {
  const navs = [...html.matchAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/g)]
    .filter(([nav]) => hasClass(nav.match(/^[^>]*>/)[0], "site-breadcrumb"));
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
  const breadcrumbs = [];
  const visit = (value) => {
    if (!value || typeof value !== "object") return;
    if (value["@type"] === "BreadcrumbList") breadcrumbs.push(value);
    for (const item of Object.values(value)) visit(item);
  };
  schemas.forEach(visit);
  if (!spec) {
    assert.equal(navs.length, 0, `${route}: breadcrumb interdit`);
    assert.equal(breadcrumbs.length, 0, `${route}: BreadcrumbList interdit`);
    return;
  }
  assert.equal(navs.length, 1, `${route}: un breadcrumb visible attendu`);
  const nav = navs[0][0];
  assert.equal(attr(nav, "aria-label"), spec.aria, `${route}: nom accessible localisé`);
  assert.match(nav, /<ol\b/, `${route}: liste ordonnée`);
  const items = [...nav.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((match) => match[1]);
  assert.equal(items.length, 2, `${route}: deux niveaux exactement`);
  const links = [...nav.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 1, `${route}: seul l'accueil est cliquable`);
  assert.equal(attr(links[0][0], "href"), `/${spec.locale}`, `${route}: accueil localisé`);
  assert.equal(text(links[0][1]), spec.home, `${route}: libellé accueil`);
  assert.match(items[0], /<a\b/, `${route}: accueil au premier niveau`);
  assert.doesNotMatch(items[1], /<(?:a|button)\b|\b(?:href|tabindex|role)=/, `${route}: page courante non interactive`);
  assert.match(items[1], /aria-current="page"/, `${route}: page courante accessible`);
  // Decorative separators must be hidden from the accessibility tree.
  const currentText = items[1].replace(/<span\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, "");
  assert.equal(text(currentText), spec.name, `${route}: nom de page localisé`);
  const containers = [...html.matchAll(/<(section|header)\b[^>]*>[\s\S]*?<\/\1>/g)];
  const container = containers.find(([markup]) => hasClass(markup.match(/^[^>]*>/)[0], spec.container))?.[0];
  assert.ok(container?.includes(nav), `${route}: breadcrumb dans la hero / le header de contenu`);
  assert.ok(container.indexOf(nav) < container.indexOf("<h1"), `${route}: breadcrumb avant H1`);
  const canonical = [...html.matchAll(/<link\b[^>]*>/g)].find(([tag]) => attr(tag, "rel") === "canonical")?.[0];
  assert.equal(attr(canonical ?? "", "href"), origin + route, `${route}: canonical réel`);
  assert.equal(breadcrumbs.length, 1, `${route}: un BreadcrumbList attendu`);
  assert.deepEqual(breadcrumbs[0], {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: spec.home, item: `${origin}/${spec.locale}` },
      { "@type": "ListItem", position: 2, name: spec.name, item: attr(canonical, "href") },
    ],
  }, `${route}: JSON-LD identique au visible et aux canonical`);
}

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(file);
    else if (entry.name.endsWith(".html")) yield file;
  }
}

let checked = 0;
const blogSpecs = new Map(blogExpectations().map(spec => [spec.route.replace(/\/$/, ''), spec]));
const seen = new Set();
for (const file of htmlFiles("dist")) {
  const route = "/" + path.relative("dist", file).replaceAll(path.sep, "/").replace(/(?:^|\/)index\.html$/, "").replace(/\.html$/, "");
  if (blogSpecs.has(route)) validateBlogBreadcrumb(fs.readFileSync(file, "utf8"), blogSpecs.get(route));
  else validate(fs.readFileSync(file, "utf8"), route, expected.get(route));
  seen.add(route);
  checked++;
}
for (const route of expected.keys()) assert.ok(seen.has(route), `Page attendue absente : ${route}`);

// Prove the assertions reject realistic regressions without touching dist or sources.
const route = "/fr/a-propos";
const good = fs.readFileSync("dist/fr/a-propos/index.html", "utf8");
const spec = expected.get(route);
const nav = good.match(/<nav\b[^>]*class="site-breadcrumb[^>]*>[\s\S]*?<\/nav>/)[0];
const mutations = [
  ["absence institutionnelle", good.replace(nav, "")],
  ["page courante cliquable", good.replace(/<span([^>]*aria-current="page"[^>]*)>([^<]*)<\/span>/, '<a$1 href="/fr/a-propos">$2</a>')],
  ["accueil mauvaise langue", good.replace(nav, nav.replace('href="/fr"', 'href="/en"'))],
  ["libellé erroné", good.replace(nav, nav.replace(spec.home, "Wrong home"))],
  ["page courante non signalée", good.replace(nav, nav.replace('aria-current="page"', 'aria-current="false"'))],
  ["URL structurée erronée", good.replace('"item":"https://formation-pour-tous.fr/fr/a-propos"', '"item":"https://formation-pour-tous.fr/en/about"')],
  ["hors hero", good.replace(nav, "").replace("</main>", `${nav}</main>`)],
];
for (const [name, broken] of mutations) {
  assert.notEqual(broken, good, `Mutation non appliquée : ${name}`);
  assert.throws(() => validate(broken, route, spec), undefined, `Régression non détectée : ${name}`);
}
assert.throws(() => validate(good, "/fr/ressources", undefined), /interdit/);
assert.throws(() => validate(good.replace(nav, ""), "/fr/ressources", undefined), /BreadcrumbList interdit/);
console.log(`Breadcrumb : ${expected.size} pages institutionnelles, ${blogSpecs.size} pages blog, ${checked - expected.size - blogSpecs.size} pages exclues ; 9 mutations rejetées.`);
