import fs from "node:fs";
import path from "node:path";
import { blogExpectations } from './blog/expected.mjs';

// Contrôle des fichiers locaux uniquement, à lancer après un build frais.
const dist = path.resolve("dist");
const errors = [];
const expected = new Map();
const siteOrigin = "https://formation-pour-tous.fr";
const seoByCanonical = new Map();
const fichePaths = { fr: "fiche", en: "sheet", it: "scheda" };
const resources = { fr: "ressources", en: "resources", it: "risorse" };
const resultsRoutes = new Set(["/fr/resultats", "/en/results", "/it/risultati"]);
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

function getAttribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=["']([^"']+)["']`, "i"));
  return match?.[1];
}

function getLinks(html, rel) {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => ({
      rel: getAttribute(tag, "rel"),
      href: getAttribute(tag, "href"),
      hreflang: getAttribute(tag, "hreflang"),
    }))
    .filter((link) => link.rel === rel);
}

function decodeXml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&apos;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function getXmlLocs(xml) {
  return [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)]
    .map((match) => decodeXml(match[1].trim()));
}

function addRoute(route, source, locale) {
  const relative = route === "/404" ? "404.html" : `${route.slice(1)}${route === "/" ? "" : "/"}index.html`;
  const file = path.resolve(dist, relative);
  if (!file.startsWith(dist + path.sep)) throw new Error(`Route hors dist : ${route}`);
  if (expected.has(file)) errors.push(`Collision ${route} : ${source} et ${expected.get(file).source}`);
  expected.set(file, { route, source, locale });
}

function scanPages(directory, prefix = "") {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    if (entry.isDirectory()) scanPages(path.join(directory, entry.name), relative + "/");
    else if (entry.name.endsWith(".astro") && !relative.includes("[")) {
      const route = "/" + relative.replace(/\.astro$/, "").replace(/(^|\/)index$/, "").replace(/\/$/, "");
      const locale = /^(fr|en|it)\//.exec(relative)?.[1];
      addRoute(route, `src/pages/${relative}`, locale);
    }
  }
}

try {
  scanPages("src/pages");
  for (const spec of blogExpectations()) addRoute(spec.route, 'blog', spec.lang);
  if (![...expected.values()].some(({ route }) => route === "/404")) errors.push("Source 404 absente");
  const essential = ["/fr", "/en", "/it", "/fr/ressources", "/en/resources", "/it/risorse",
    "/fr/explorer", "/en/explore", "/it/esplora", "/fr/resultats", "/en/results", "/it/risultati"];
  const staticRoutes = new Set([...expected.values()].map(({ route }) => route));
  for (const route of essential) if (!staticRoutes.has(route)) errors.push(`Route essentielle absente des sources : ${route}`);
  const catalogue = { fr: new Map(), en: new Map(), it: new Map() };
  for (const entry of fs.readdirSync("src/content/fiches", { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const directory = path.join("src/content/fiches", entry.name);
    const meta = readJson(path.join(directory, "meta.json"));
    for (const locale of Object.keys(fichePaths)) {
      const content = readJson(path.join(directory, `${locale}.json`));
      if (typeof content.slug !== "string" || !content.slug.trim()) throw new Error(`${entry.name}/${locale} : slug absent`);
      const route = `/${locale}/${fichePaths[locale]}/${content.slug.trim()}`;
      addRoute(route, `${entry.name}/${locale}.json`, locale);
      if (meta.actif) catalogue[locale].set(meta.id, route);
    }
  }
  for (const [file, { route, locale }] of expected) {
    if (!fs.existsSync(file)) { errors.push(`${route} : fichier absent ${path.relative(dist, file)}`); continue; }
    const html = fs.readFileSync(file, "utf8");
    if (!html.trim()) errors.push(`${route} : HTML vide`);
    if (["/fr/contact", "/en/contact", "/it/contatto"].includes(route)) {
      const form = html.match(/<form\b[^>]*\bdata-contact-form\b[^>]*>/i)?.[0] ?? "";
      if (getAttribute(form, "action") !== "/api/contact.php"
        || getAttribute(form, "method")?.toLowerCase() !== "post") {
        errors.push(`${route} : le formulaire de production doit envoyer en POST à /api/contact.php`);
      }
    }
    if (locale && html.includes('class="site-header"')) {
      const blogLinks = [...html.matchAll(/<a\b[^>]*>/g)].map(m => m[0])
        .filter(tag => getAttribute(tag, 'href') === `/${locale}/blog/`);
      if (blogLinks.length < 3 || blogLinks.some(tag => getAttribute(tag, 'target') === '_blank'
        || /noopener|noreferrer/.test(getAttribute(tag, 'rel') ?? ''))) {
        errors.push(`${route} : liens Blog internes attendus dans le shell institutionnel`);
      }
      if ([...html.matchAll(/<a\b[^>]*>/g)].some(([tag]) => getAttribute(tag, 'href') === `https://formation-pour-tous.fr/${locale}/blog/`)) errors.push(`${route} : ancien lien Blog externe`);
    }
    if (resultsRoutes.has(route)) {
      const robots = [...html.matchAll(/<meta\b[^>]*>/gi)]
        .map(([tag]) => tag)
        .filter((tag) => getAttribute(tag, "name")?.toLowerCase() === "robots")
        .map((tag) => getAttribute(tag, "content")?.toLowerCase().split(/[\s,]+/) ?? []);
      if (robots.length !== 1 || !robots[0].includes("noindex") || robots[0].includes("index")) {
        errors.push(`${route} : une directive robots noindex sans index attendue`);
      }
    }
    if (locale && !new RegExp(`<html\\b[^>]*\\blang=["']${locale}["']`, "i").test(html)) {
      errors.push(`${route} : langue HTML attendue ${locale}`);
    }
    if (route === "/404") {
      const robots = [...html.matchAll(/<meta\b[^>]*>/gi)]
        .map(([tag]) => tag)
        .filter((tag) => getAttribute(tag, "name")?.toLowerCase() === "robots")
        .map((tag) => getAttribute(tag, "content")?.toLowerCase().split(/[\s,]+/) ?? []);
      if (robots.length !== 1 || !robots[0].includes("noindex") || !robots[0].includes("follow") || robots[0].some((token) => token === "index")) {
        errors.push(`${route} : directive robots noindex, follow attendue`);
      }
      if (getLinks(html, "canonical").length !== 0) errors.push(`${route} : canonical interdit`);
      if (getLinks(html, "alternate").length !== 0) errors.push(`${route} : hreflang interdit`);
      if (!/<html\b[^>]*\blang=["']fr["']/i.test(html)) errors.push(`${route} : fallback français attendu`);
      if (!html.includes('href="/fr"')) errors.push(`${route} : lien retour français attendu dans le fallback`);
      continue;
    }
    if (route === "/") continue;
    const canonicalLinks = getLinks(html, "canonical");
    const expectedCanonical = `${siteOrigin}${route}`;
    if (canonicalLinks.length !== 1) {
      errors.push(`${route} : un canonical attendu, ${canonicalLinks.length} trouvé(s)`);
      continue;
    }
    if (canonicalLinks[0].href !== expectedCanonical) {
      errors.push(`${route} : canonical inattendu ${canonicalLinks[0].href}`);
    }
    if (seoByCanonical.has(expectedCanonical)) {
      errors.push(`${route} : canonical dupliqué ${expectedCanonical}`);
    }
    const alternates = new Map();
    for (const link of getLinks(html, "alternate")) {
      if (!link.hreflang || !link.href) continue;
      if (alternates.has(link.hreflang)) errors.push(`${route} : hreflang dupliqué ${link.hreflang}`);
      alternates.set(link.hreflang, link.href);
    }
    seoByCanonical.set(expectedCanonical, { route, locale, alternates });
  }
  const canonicalExpected = new Set(
    [...expected.values()]
      .filter(({ route }) => route !== "/" && route !== "/404")
      .map(({ route }) => `${siteOrigin}${route}`),
  );
  const sitemapExpected = new Set(
    [...canonicalExpected].filter((canonical) => !resultsRoutes.has(new URL(canonical).pathname)),
  );
  for (const canonical of canonicalExpected) {
    const seo = seoByCanonical.get(canonical);
    if (!seo) continue;
    if (seo.locale) {
      if (/^\/(fr|en|it)\/blog\/.+/.test(seo.route)) {
        if (seo.alternates.size) errors.push(`${seo.route} : hreflang interdit hors index principal du blog`);
        continue;
      }
      for (const lang of [...Object.keys(fichePaths), "x-default"]) {
        if (!seo.alternates.has(lang)) errors.push(`${seo.route} : hreflang absent ${lang}`);
      }
      if (seo.alternates.get("x-default") !== seo.alternates.get("fr")) {
        errors.push(`${seo.route} : x-default doit cibler la variante française`);
      }
      for (const locale of Object.keys(fichePaths)) {
        const target = seo.alternates.get(locale);
        const targetSeo = target ? seoByCanonical.get(target) : undefined;
        if (!targetSeo) {
          errors.push(`${seo.route} : cible hreflang ${locale} absente ${target}`);
          continue;
        }
        if (targetSeo.locale !== locale) errors.push(`${seo.route} : langue cible ${locale} incohérente ${targetSeo.locale}`);
        for (const [lang, href] of seo.alternates) {
          if (targetSeo.alternates.get(lang) !== href) {
            errors.push(`${seo.route} : hreflang non réciproque via ${targetSeo.route} pour ${lang}`);
          }
        }
      }
    }
  }
  const sitemapIndexFile = path.join(dist, "sitemap-index.xml");
  const sitemapUrls = [];
  if (!fs.existsSync(sitemapIndexFile)) {
    errors.push("Sitemap : index absent dist/sitemap-index.xml");
  } else {
    const indexXml = fs.readFileSync(sitemapIndexFile, "utf8");
    const childUrls = getXmlLocs(indexXml);
    if (!indexXml.includes("<sitemapindex") || childUrls.length === 0) {
      errors.push("Sitemap : index vide ou structure inattendue");
    }
    for (const childUrl of childUrls) {
      let parsed;
      try {
        parsed = new URL(childUrl);
      } catch {
        errors.push(`Sitemap : URL enfant invalide ${childUrl}`);
        continue;
      }
      if (parsed.origin !== siteOrigin || !/^\/sitemap-[^/]+\.xml$/.test(parsed.pathname)) {
        errors.push(`Sitemap : fichier enfant inattendu ${childUrl}`);
        continue;
      }
      const childFile = path.resolve(dist, decodeURIComponent(parsed.pathname.slice(1)));
      if (!childFile.startsWith(dist + path.sep) || !fs.existsSync(childFile)) {
        errors.push(`Sitemap : fichier enfant absent ${childUrl}`);
        continue;
      }
      const childXml = fs.readFileSync(childFile, "utf8");
      if (!childXml.includes("<urlset")) errors.push(`Sitemap : urlset absent ${path.basename(childFile)}`);
      if (/<xhtml:link\b/i.test(childXml)) errors.push(`Sitemap : alternates XHTML hors périmètre dans ${path.basename(childFile)}`);
      sitemapUrls.push(...getXmlLocs(childXml));
    }
  }
  const actualSitemapUrls = new Set();
  for (const value of sitemapUrls) {
    if (actualSitemapUrls.has(value)) errors.push(`Sitemap : URL dupliquée ${value}`);
    actualSitemapUrls.add(value);
    let url;
    try {
      url = new URL(value);
    } catch {
      errors.push(`Sitemap : URL invalide ${value}`);
      continue;
    }
    if (url.protocol !== "https:" || url.origin !== siteOrigin) errors.push(`Sitemap : domaine ou protocole invalide ${value}`);
    const isBlog = /^\/(fr|en|it)\/blog(?:\/|$)/.test(url.pathname);
    if (url.pathname === "/" || (!isBlog && url.pathname.endsWith("/"))) errors.push(`Sitemap : slash final ou racine interdite ${value}`);
    if (isBlog && !url.pathname.endsWith('/')) errors.push(`Sitemap : slash final du blog absent ${value}`);
    if (url.pathname === "/404" || url.pathname === "/404.html") errors.push(`Sitemap : 404 interdite ${value}`);
    if (/^\/blog(?:\/|$)/.test(url.pathname)) errors.push(`Sitemap : ancien chemin physique blog interdit ${value}`);
    const seo = seoByCanonical.get(value);
    if (!seo) errors.push(`Sitemap : canonical HTML correspondant absent ${value}`);
  }
  for (const expectedUrl of sitemapExpected) {
    if (!actualSitemapUrls.has(expectedUrl)) errors.push(`Sitemap : URL attendue absente ${expectedUrl}`);
  }
  for (const actualUrl of actualSitemapUrls) {
    if (!sitemapExpected.has(actualUrl)) errors.push(`Sitemap : URL inattendue ${actualUrl}`);
  }
  if (actualSitemapUrls.size === 0) errors.push("Sitemap : aucune URL générée");
  for (const locale of Object.keys(resources)) {
    const html = fs.readFileSync(path.join(dist, locale, resources[locale], "index.html"), "utf8");
    const match = html.match(new RegExp(`<script\\b[^>]*\\bid=["']search-config-${locale}["'][^>]*>([\\s\\S]*?)<\\/script>`, "i"));
    if (!match) { errors.push(`${locale} : index de recherche absent`); continue; }
    const { documents } = JSON.parse(match[1]);
    if (!Array.isArray(documents)) throw new Error(`${locale} : documents doit être un tableau`);
    const ids = new Set();
    for (const document of documents) {
      if (ids.has(document.id)) errors.push(`${locale} : document dupliqué ${document.id}`);
      ids.add(document.id);
      if (!catalogue[locale].has(document.id) || catalogue[locale].get(document.id) !== document.path) {
        errors.push(`${locale}/${document.id} : chemin de recherche inattendu ${document.path}`);
      }
    }
    for (const id of catalogue[locale].keys()) if (!ids.has(id)) errors.push(`${locale} : fiche active absente de l’index ${id}`);
  }
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(`Artefacts : ${expected.size} routes présentes, langues HTML et destinations des index FR/EN/IT vérifiées.`);
  const staticLocalizedCount = [...expected.values()].filter(({ source, locale }) => locale && source.startsWith("src/pages/")).length;
  const ficheLocalizedCount = [...expected.values()].filter(({ source, locale }) => locale && source !== 'blog' && !source.startsWith("src/pages/")).length;
  const blogCount = [...expected.values()].filter(({ source }) => source === 'blog').length;
  const languageGroups = new Set([...seoByCanonical.values()].map(({ alternates }) => alternates.get("fr")).filter(Boolean));
  console.log(`SEO HTML : ${staticLocalizedCount} pages statiques, ${ficheLocalizedCount} fiches, ${blogCount} pages blog, ${languageGroups.size} triplets FR/EN/IT vérifiés.`);
  console.log(`Sitemap : ${actualSitemapUrls.size} URL canoniques vérifiées ; 3 pages résultats noindex exclues.`);
  console.log("Limites : ni HTTP/Apache, ni liens externes, ni audit SEO ou navigateur. Build frais requis.");
} catch (error) {
  console.error(`Artefacts : ÉCHEC\n${error.message}`);
  process.exitCode = 1;
}
