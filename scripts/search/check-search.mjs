import fs from "node:fs";
import path from "node:path";

import { createSearchCore } from "../../src/lib/searchCore.ts";

const cases = {
  fr: [
    ["doctolib", "rank", "fiche-032"],
    ["doktolib", "rank", "fiche-032"],
    ["prendre rendez-vous médecin", "rank", "fiche-032"],
    ["caf", "rank", "fiche-005"],
    ["la CAF", "rank", "fiche-005"],
    ["site CAF", "rank", "fiche-005"],
    ["un compte CAF", "rank", "fiche-005"],
    ["caf et impôts", "rank", "fiche-005"],
    ["apl", "rank", "fiche-005"],
    ["aide logement", "rank", "fiche-005"],
    ["créer compte ameli", "rank", "fiche-001"],
    ["mot de passe", "rank", "fiche-014"],
    ["installer application", "rank", "fiche-020"],
    ["banque", "rank", "fiche-031"],
    ["Crédit Mutuel", "rank", "fiche-031"],
    ["Crédit Agricole", "rank", "fiche-031"],
    ["appli bancaire", "rank", "fiche-031"],
    ["application Crédit Agricole", "rank", "fiche-031"],
    ["mon compte ameli", "rank", "fiche-001"],
    ["connexion france connect", "rank", "fiche-009"],
    ["FranceConnect", "rank", "fiche-009"],
    ["France Connect", "rank", "fiche-009"],
    ["France-Connect", "rank", "fiche-009"],
    ["booking", "rank", "fiche-033"],
    ["hotel booking", "rank", "fiche-033"],
    ["PUK", "rank", "fiche-035"],
    ["code PUK", "rank", "fiche-035"],
    ["débloquer PUK", "rank", "fiche-035"],
    ["débloquer code PUK", "rank", "fiche-035"],
    ["sauvegarder", "rank", "fiche-028"],
    ["disque dur", "rank", "fiche-028"],
    ["disque externe", "rank", "fiche-028"],
    ["sauvegarder disque dur", "rank", "fiche-028"],
    ["sauvegarder disque externe", "rank", "fiche-028"],
    ["sauvegarder sur disque dur externe", "rank", "fiche-028"],
    ["recette disque dur", "empty"],
    ["recette code PUK", "empty"],
    ["recette gâteau chocolat", "empty"],
  ],
  en: [
    ["book a doctor appointment", "rank", "fiche-032"],
    ["doctolb", "rank", "fiche-032"],
    ["housing benefit", "rank", "fiche-005"],
    ["health", "rank", "fiche-001"],
    ["caf and taxes", "rank", "fiche-005"],
    ["the CAF site", "rank", "fiche-005"],
    ["create ameli account", "rank", "fiche-001"],
    ["password manager", "rank", "fiche-014"],
    ["install an app", "rank", "fiche-020"],
    ["banking app", "rank", "fiche-031"],
    ["Credit Mutuel", "rank", "fiche-031"],
    ["France Connect login", "rank", "fiche-009"],
    ["hotel booking", "rank", "fiche-033"],
    ["chocolate cake recipe", "empty"],
  ],
  it: [
    ["prenotare una visita medica", "rank", "fiche-032"],
    ["doctolb", "rank", "fiche-032"],
    ["aiuto per alloggio", "rank", "fiche-005"],
    ["salute", "rank", "fiche-001"],
    ["caf e imposte", "rank", "fiche-005"],
    ["il sito CAF", "rank", "fiche-005"],
    ["creare account ameli", "rank", "fiche-001"],
    ["gestore password", "rank", "fiche-014"],
    ["installare app", "rank", "fiche-020"],
    ["app bancaria", "rank", "fiche-031"],
    ["Credit Agricole", "rank", "fiche-031"],
    ["accesso France Connect", "rank", "fiche-009"],
    ["hotel booking", "rank", "fiche-033"],
    ["ricetta torta cioccolato", "empty"],
  ],
};

function readBuiltDocuments(locale) {
  const route = {
    fr: ["fr", "ressources"],
    en: ["en", "resources"],
    it: ["it", "risorse"],
  }[locale];
  const file = path.resolve("dist", ...route, "index.html");

  if (!fs.existsSync(file)) {
    throw new Error(`Build absent : ${file}. Exécuter npm run build avant ce contrôle.`);
  }

  const html = fs.readFileSync(file, "utf8");
  const match = html.match(
    new RegExp(`<script id="search-config-${locale}" type="application/json">(.*?)<\\/script>`),
  );

  if (!match) {
    throw new Error(`Index ${locale.toUpperCase()} introuvable dans ${file}`);
  }

  return JSON.parse(match[1]).documents;
}

let failures = 0;

for (const [locale, localeCases] of Object.entries(cases)) {
  const documents = readBuiltDocuments(locale);
  const ids = new Set(documents.map(({ id }) => id));
  const core = createSearchCore(documents, locale);
  const expectedPrefix = { fr: "/fr/fiche/", en: "/en/sheet/", it: "/it/scheda/" }[locale];

  if (documents.length !== 33 || ids.size !== documents.length) {
    console.error(`${locale}: index attendu à 33 fiches canoniques uniques, obtenu ${documents.length}/${ids.size}`);
    failures += 1;
  }

  if (documents.some(({ path: documentPath }) => !documentPath.startsWith(expectedPrefix))) {
    console.error(`${locale}: au moins une URL localisée est incorrecte`);
    failures += 1;
  }

  for (const [query, expectation, expectedId] of localeCases) {
    const results = core.search(query);
    const idsFound = results.map(({ document }) => document.id);
    const scoredResults = results.map(
      ({ document, score }) => `${document.id}:${score.toFixed(3)}`,
    );
    const passed = expectation === "empty"
      ? results.length === 0
      : idsFound[0] === expectedId;

    console.log(`${passed ? "OK" : "ECHEC"} ${locale} | ${query} | ${scoredResults.join(",") || "aucun"}`);

    if (!passed) {
      failures += 1;
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} échec(s) de calibration.`);
  process.exit(1);
}

console.log("\nCalibration Search Core réussie.");
