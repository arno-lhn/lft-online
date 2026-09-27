import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateFiche, validateCorpus } from "./check-fiche.mjs";

// Copies temporaires de deux fiches réelles : aucun second corpus à maintenir.
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), "lft-validator-"));
const temporary = path.join(temporaryRoot, "src/content/fiches");
fs.mkdirSync(temporary, { recursive: true });
const simple = "fiche-001";
const multi = "fiche-016";
let cases = 0;
function mutate(id, file, change, expected) {
  const destination = path.join(temporary, id, file);
  const original = fs.readFileSync(destination, "utf8");
  try {
    fs.writeFileSync(destination, JSON.stringify(change(JSON.parse(original))));
    const errors = validateFiche(id, temporary);
    assert.ok(errors.some((error) => error.includes(expected)), `${file} : diagnostic attendu "${expected}", obtenu ${errors.join("; ")}`);
    cases++;
  } finally {
    fs.writeFileSync(destination, original);
  }
}

try {
  for (const id of [simple, multi]) {
    fs.cpSync(path.resolve("src/content/fiches", id), path.join(temporary, id), { recursive: true });
    assert.deepEqual(validateFiche(id, temporary), [], `${id} : témoin valide`);
  }
  mutate(simple, "meta.json", (v) => ({ ...v, actif: "true" }), '"actif" doit être un booléen');
  mutate(simple, "fr.json", (v) => { delete v.slug; return v; }, '"slug"');
  mutate(simple, "fr.json", (v) => ({ ...v, officialLink: { label: "", url: "https://example.com" } }), '"label"');
  mutate(simple, "fr.json", (v) => ({ ...v, officialLink: { label: "Site", url: "http://example.com" } }), 'URL HTTPS');
  mutate(simple, "fr.json", (v) => ({ ...v, officialLink: { label: "Site", url: "not-a-url" } }), 'URL HTTPS');
  mutate(simple, "fr.json", (v) => ({ ...v, audio: { resume: "/audio/fiches/fr/missing.mp3" } }), "fichier audio absent");
  mutate(simple, "meta.json", (v) => ({ ...v, actions: [42] }), 'chaque élément de "actions"');
  mutate(multi, "meta.json", (v) => ({ ...v, serviceDefaut: "non-declare" }), "n’est pas présent");
  mutate(multi, "meta.json", (v) => ({ ...v, services: [...v.services, v.services[0]] }), "doublons");
  mutate(simple, "fr.json", () => null, "racine JSON doit être un objet");
  mutate(simple, "fr.json", () => [], "racine JSON doit être un objet");
  mutate(simple, "meta.json", (v) => { delete v.intentionSecondaire; return v; }, '"intentionSecondaire"');
  // JSON.parse accepte un exposant qui déborde vers Infinity.
  const sourceFile = path.join(temporary, simple, "source.json");
  const originalSource = fs.readFileSync(sourceFile, "utf8");
  fs.writeFileSync(sourceFile, originalSource.replace(/"dureeSecondes"\s*:\s*[\d.eE+-]+/, '"dureeSecondes": 1e400'));
  assert.ok(validateFiche(simple, temporary).some((e) => e.includes("nombre fini")));
  fs.writeFileSync(sourceFile, originalSource);
  cases++;

  const metaFile = path.join(temporary, simple, "meta.json");
  const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
  fs.writeFileSync(metaFile, JSON.stringify({ ...meta, intentionSecondaire: null, actions: [] }));
  const contentFile = path.join(temporary, simple, "fr.json");
  const content = JSON.parse(fs.readFileSync(contentFile, "utf8"));
  delete content.searchIntentions;
  fs.writeFileSync(contentFile, JSON.stringify({ ...content, audio: {} }));
  assert.deepEqual(validateFiche(simple, temporary), [], "nullable, optionnels et tableaux vides restent acceptés");

  const otherFile = path.join(temporary, multi, "fr.json");
  const other = JSON.parse(fs.readFileSync(otherFile, "utf8"));
  fs.writeFileSync(otherFile, JSON.stringify({ ...other, slug: content.slug }));
  assert.ok(validateCorpus(temporary).errors.some((e) => e.includes("déjà utilisé")));
  const cli = spawnSync(process.execPath, [fileURLToPath(new URL("./check-fiche.mjs", import.meta.url)), "--all"], {
    cwd: temporaryRoot, encoding: "utf8",
  });
  assert.equal(cli.status, 1, `La CLI doit propager l'échec : ${cli.stderr}`);
  assert.ok(cli.stderr.includes("déjà utilisé"));
  cases++;
  console.log(`Validateur : ${cases} cas invalides rejetés ; témoins simple/multi-service et champs optionnels acceptés.`);
} finally {
  // Vérifier la cible absolue avant la suppression récursive des seules fixtures.
  const cleanup = path.resolve(temporaryRoot);
  assert.equal(path.dirname(cleanup), path.resolve(os.tmpdir()));
  assert.ok(path.basename(cleanup).startsWith("lft-validator-"));
  fs.rmSync(cleanup, { recursive: true, force: true });
}
