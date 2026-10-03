import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { blogExpectations } from './blog/expected.mjs';

// Attentes issues des sources localisées, indépendantes du rendu des layouts.
// Ce contrôle ne certifie pas la qualité linguistique des textes sources.
const staticMetadata = {
  HomePage: ["homepage.hero.title", "homepage.seo.description"],
  AProposPage: ["about.pageTitle", "about.hero.subtitle"],
  ComitePedagogiquePage: ["comite.pageTitle", "comite.hero.subtitle"],
  LftLabPage: ["lftLab.pageTitle", "lftLab.hero.subtitle"],
  ContactPage: ["contactPage.title", "contactPage.introduction"],
  AccessibilitePage: ["accessibilityPage.pageTitle", "accessibilityPage.sections.commitment.p1"],
  ConditionsUtilisationPage: ["termsPage.pageTitle", "termsPage.sections.general.p1"],
  MentionsLegalesPage: ["legalNoticePage.pageTitle", "legalNoticePage.sections.purpose.p1"],
  PolitiqueConfidentialitePage: ["privacyPolicyPage.pageTitle", "privacyPolicyPage.sections.noAccount.p2"],
  RessourcesPage: ["resources.title", "site.baseline"],
  ResultsPage: ["results.pageTitle", "results.title"],
  ExplorerThemesPage: ["exploreThemes.pageTitle", "exploreThemes.intro"],
};
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});
const textAt = (data, key) => key.split(".").reduce((value, part) => value?.[part], data);
function decodeHtml(value) {
  const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: "\u00a0" };
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (_entity, code) => {
    if (!code.startsWith("#")) return named[code.toLowerCase()];
    return String.fromCodePoint(code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : +code.slice(1));
  });
}
const attribute = (tag, name) => new RegExp(`\\b${name}=(["'])([\\s\\S]*?)\\1`, "i").exec(tag)?.[2];
function verify(html, expected, locale) {
  assert.equal(attribute(/<html\b[^>]*>/i.exec(html)?.[0] ?? "", "lang"), locale, "langue HTML");
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const descriptions = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .filter(([tag]) => attribute(tag, "name")?.toLowerCase() === "description");
  assert.equal(titles.length, 1, "un title attendu");
  assert.equal(descriptions.length, 1, "une description attendue");
  for (const key of ["title", "description"]) {
    assert.ok(typeof expected[key] === "string" && expected[key].trim(), `source ${locale} ${key} vide`);
  }
  assert.equal(decodeHtml(titles[0][1]), expected.title, `title différent de la source ${locale}`);
  assert.equal(decodeHtml(attribute(descriptions[0][0], "content") ?? ""), expected.description,
    `description différente de la source ${locale}`);
}

try {
  const expected = new Map();
  const locales = fs.readdirSync("src/i18n/locales", { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  assert.ok(locales.length, "Aucun catalogue localisé");
  const fiches = fs.readdirSync("src/content/fiches", { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => {
      const dir = path.join("src/content/fiches", entry.name);
      return { dir, meta: readJson(path.join(dir, "meta.json")) };
    });
  const activeCount = fiches.filter(({ meta }) => meta.actif).length;
  const add = (route, locale, kind, title, description) => {
    assert.ok(!expected.has(route), `Attente dupliquée : ${route}`);
    expected.set(route, { locale, kind, title, description });
  };
  for (const locale of locales) {
    const common = readJson(`src/i18n/locales/${locale}/common.json`);
    for (const file of walk(`src/pages/${locale}`).filter((file) => file.endsWith(".astro"))) {
      const source = fs.readFileSync(file, "utf8");
      const relative = path.relative("src/pages", file).split(path.sep).join("/");
      if (relative.endsWith("/[slug].astro") && source.includes("FicheContent.astro")) {
        const prefix = "/" + path.posix.dirname(relative);
        for (const { dir, meta } of fiches) {
          const content = readJson(path.join(dir, `${locale}.json`));
          const description = meta.multiService
            ? readJson(path.join(dir, "services", meta.serviceDefaut, `${locale}.json`)).description
            : content.description;
          add(`${prefix}/${content.slug}`, locale, meta.multiService ? "multi-service" : "simple",
            `${content.titre} — ${common.site.name}`, description);
        }
      } else {
        assert.ok(!relative.includes("["), `Route dynamique sans contrat de métadonnées : ${relative}`);
        const component = /import\s+(\w+)\s+from\s+["'][^"']*\/components\/\w+\.astro["']/.exec(source)?.[1];
        const keys = staticMetadata[component];
        assert.ok(keys, `Page sans contrat de métadonnées : ${relative}`);
        const route = "/" + relative.replace(/\.astro$/, "").replace(/\/index$/, "");
        const title = textAt(common, keys[0]);
        const description = textAt(common, keys[1]);
        add(route, locale, "statique", title, component === "ExplorerThemesPage"
          ? description.replace("{{count}}", String(activeCount)) : description);
      }
    }
  }
  for (const spec of blogExpectations()) {
    add(spec.route.replace(/\/$/, ''), spec.lang, `blog-${spec.kind}`, spec.title, spec.description);
  }
  // Une nouvelle langue/route produite ne doit pas échapper silencieusement au contrôle.
  const htmlFiles = walk("dist").filter((file) => file.endsWith(".html"));
  const observed = new Set();
  const errors = [];
  const samples = new Map();
  for (const file of htmlFiles) {
    const relative = path.relative("dist", file).split(path.sep).join("/");
    if (relative === "index.html" || relative === "404.html") continue;
    const route = "/" + relative.replace(/\/index\.html$/, "");
    const entry = expected.get(route);
    assert.ok(entry, `HTML sans contrat de métadonnées : ${route}`);
    observed.add(route);
    const html = fs.readFileSync(file, "utf8");
    try { verify(html, entry, entry.locale); }
    catch (error) { errors.push(`${route} : ${error.message}`); }
    samples.set(`${entry.locale}/${entry.kind}`, { html, entry });
  }
  for (const route of expected.keys()) assert.ok(observed.has(route), `HTML absent : ${route}`);
  assert.ok(expected.size, "Aucune page contrôlée");
  if (errors.length) throw new Error(`${errors.length} page(s) en échec\n${errors.slice(0, 6).join("\n")}`);

  // Mutations en mémoire : retour au générique FR, métadonnées d'une autre langue,
  // balise absente/dupliquée. Les fichiers du build restent intacts.
  let mutations = 0;
  for (const { html, entry } of samples.values()) {
    const foreign = [...samples.values()].find(({ entry: other }) => other.locale !== entry.locale && other.title !== entry.title);
    assert.ok(foreign, "Un témoin d'une autre langue est nécessaire");
    const variants = [
      html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${foreign.entry.title}</title>`),
      html.replace(/<meta\b[^>]*name="description"[^>]*>/i,
        '<meta name="description" content="Des ressources simples pour agir dans le numérique.">'),
      html.replace(/<meta\b[^>]*name="description"[^>]*>/i,
        `<meta name="description" content="${foreign.entry.description.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}">`),
      html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, ""),
      html.replace(/<meta\b[^>]*name="description"[^>]*>/i, ""),
      html.replace("</head>", '<meta name="description" content=""> </head>'),
    ];
    for (const changed of variants) {
      assert.notEqual(changed, html, "Mutation sans effet");
      assert.throws(() => verify(changed, entry, entry.locale));
      mutations++;
    }
  }
  console.log(`Métadonnées : ${expected.size} pages (${locales.join("/")}), dont ${[...expected.values()].filter(e => e.kind === "simple").length} fiches simples et ${[...expected.values()].filter(e => e.kind === "multi-service").length} multi-services ; ${mutations} mutations rejetées.`);
  console.log("Limite : comparaison aux sources localisées, pas de détection linguistique ni de validation éditoriale automatique.");
} catch (error) {
  console.error(`Métadonnées : ÉCHEC\n${error.message}`);
  process.exitCode = 1;
}
