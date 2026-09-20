import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

// Contrôle du build local ; ne mesure pas le rendu ou la performance réseau.
const dist = path.resolve("dist");
function filesIn(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}
function localFile(url, from = dist) {
  assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(url), `Police/CSS externe : ${url}`);
  const file = url.startsWith("/") ? path.resolve(dist, url.slice(1)) : path.resolve(from, url);
  assert.ok(file.startsWith(dist + path.sep), `Chemin hors dist : ${url}`);
  assert.ok(fs.existsSync(file), `Ressource absente : ${url}`);
  return file;
}
try {
  let pages = 0;
  const assets = new Set();
  for (const file of filesIn(dist).filter((file) => file.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8");
    // La redirection racine n'utilise pas le layout du site.
    if (file === path.join(dist, "index.html")) continue;
    const cssSources = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
      .map((match) => ({ css: match[1], from: path.dirname(file) }));
    for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
      if (!/rel=["']stylesheet["']/.test(tag)) continue;
      const href = /href=["']([^"']+)["']/.exec(tag)?.[1];
      assert.ok(href, `Feuille sans href : ${file}`);
      const cssFile = localFile(href, path.dirname(file));
      cssSources.push({ css: fs.readFileSync(cssFile, "utf8"), from: path.dirname(cssFile) });
    }
    const css = cssSources.map(({ css }) => css).join("\n");
    assert.match(css, /--lft-font-sans:\s*["']?Inter["']?\s*,[^;}]*system-ui/, `${file} : fallback Inter absent`);
    assert.match(css, /--lft-font-(?:serif|display):\s*["']?Playfair Display["']?\s*,[^;}]*serif/, `${file} : fallback Playfair absent`);
    assert.match(css, /font-family:\s*var\(--lft-font-sans\)/, `${file} : usage Inter absent`);
    assert.match(css, /font-family:\s*var\(--lft-font-(?:serif|display)\)/, `${file} : usage Playfair absent`);
    for (const family of ["Inter", "Playfair Display"]) {
      for (const style of ["normal", "italic"]) {
        const faces = cssSources.flatMap(({ css, from }) =>
          [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map((match) => ({ body: match[1], from })))
          .filter(({ body }) => new RegExp(`font-family:\\s*["']?${family}["']?\\s*;`).test(body)
            && new RegExp(`font-style:\\s*${style}\\s*;`).test(body));
        assert.equal(faces.length, 1, `${file} : @font-face ${family} ${style} attendu`);
        const { body, from } = faces[0];
        assert.match(body, /font-display:\s*swap\s*;/);
        assert.ok(!/local\s*\(/i.test(body), "La police ne doit pas dépendre d'une installation locale");
        const weights = /font-weight:\s*(\d+)\s+(\d+)/.exec(body);
        assert.ok(weights && +weights[1] <= 400 && +weights[2] >= 700, `${family} : graisses 400–700 non couvertes`);
        const urls = [...body.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)];
        assert.equal(urls.length, 1, `${family} : une source WOFF2 locale attendue`);
        const asset = localFile(urls[0][1], from);
        const bytes = fs.readFileSync(asset);
        assert.equal(bytes.toString("ascii", 0, 4), "wOF2", `WOFF2 invalide : ${asset}`);
        assert.equal(bytes.readUInt32BE(8), bytes.length, `WOFF2 tronqué : ${asset}`);
        assets.add(asset);
      }
    }
    pages++;
  }
  assert.ok(pages > 0, "Aucune page contrôlée");
  assert.equal(assets.size, 4, "Quatre fichiers de police attendus");
  console.log(`Polices : ${pages} HTML reliés aux 4 variantes locales ; fallbacks, usages CSS et WOFF2 vérifiés (${[...assets].reduce((n, file) => n + fs.statSync(file).size, 0)} octets).`);
} catch (error) {
  console.error(`Polices : ÉCHEC\n${error.message}`);
  process.exitCode = 1;
}
