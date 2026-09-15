import fs from "node:fs";
import path from "node:path";

// Contrôle des fichiers locaux uniquement, à lancer après un build frais.
const dist = path.resolve("dist");
const errors = [];
const expected = new Map();
const fichePaths = { fr: "fiche", en: "sheet", it: "scheda" };
const resources = { fr: "ressources", en: "resources", it: "risorse" };
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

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
    if (locale && !new RegExp(`<html\\b[^>]*\\blang=["']${locale}["']`, "i").test(html)) {
      errors.push(`${route} : langue HTML attendue ${locale}`);
    }
  }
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
  console.log("Limites : ni HTTP/Apache, ni liens externes, ni audit SEO ou navigateur. Build frais requis.");
} catch (error) {
  console.error(`Artefacts : ÉCHEC\n${error.message}`);
  process.exitCode = 1;
}
