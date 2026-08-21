import fs from "node:fs";
import path from "node:path";

const ficheId = process.argv[2];

if (!ficheId) {
  console.error("Erreur : indique l'identifiant de la fiche à vérifier.");
  console.error("Exemple : node scripts/check-data/check-fiche.mjs fiche-001");
  process.exit(1);
}

const ficheDirectory = path.resolve(
  "src",
  "content",
  "fiches",
  ficheId,
);

const errors = [];

function addError(message) {
  errors.push(message);
}

function readJson(filename) {
  const filePath = path.join(ficheDirectory, filename);

  if (!fs.existsSync(filePath)) {
    addError(`${filename} : fichier manquant`);
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    addError(`${filename} : JSON invalide`);
    return null;
  }
}

function requireString(object, field, filename) {
  if (typeof object?.[field] !== "string" || object[field].trim() === "") {
    addError(`${filename} : "${field}" doit être une chaîne non vide`);
  }
}

function requireBoolean(object, field, filename) {
  if (typeof object?.[field] !== "boolean") {
    addError(`${filename} : "${field}" doit être un booléen`);
  }
}

function requireArray(object, field, filename) {
  if (!Array.isArray(object?.[field])) {
    addError(`${filename} : "${field}" doit être un tableau`);
  }
}

if (!fs.existsSync(ficheDirectory)) {
  console.error(`Erreur : fiche introuvable : ${ficheId}`);
  process.exit(1);
}

const meta = readJson("meta.json");
const source = readJson("source.json");
const maintenance = readJson("maintenance.json");
const locales = ["fr", "en", "it"];

const localizedContent = Object.fromEntries(
  locales.map((locale) => [locale, readJson(`${locale}.json`)]),
);

if (meta) {
  requireString(meta, "id", "meta.json");
  requireBoolean(meta, "actif", "meta.json");
  requireBoolean(meta, "recommandable", "meta.json");
  requireBoolean(meta, "multiService", "meta.json");

  requireString(meta, "niveau", "meta.json");
  requireString(meta, "theme", "meta.json");
  requireString(meta, "sousTheme", "meta.json");
  requireString(meta, "intentionPrincipale", "meta.json");

  requireArray(meta, "actions", "meta.json");
  requireArray(meta, "blocages", "meta.json");
  requireArray(meta, "devices", "meta.json");

  if (meta.id !== ficheId) {
    addError(
      `meta.json : l'id "${meta.id}" ne correspond pas au dossier "${ficheId}"`,
    );
  }

  if (meta.multiService !== false) {
    addError(
      "meta.json : ce premier validateur attend une fiche simple (multiService: false)",
    );
  }
}

if (source) {
  requireString(source, "type", "source.json");
  requireString(source, "url", "source.json");
  requireString(source, "videoId", "source.json");
  requireString(source, "auteur", "source.json");
  requireString(source, "auteurUrl", "source.json");

  if (
    typeof source.dureeSecondes !== "number" ||
    source.dureeSecondes <= 0
  ) {
    addError(
      'source.json : "dureeSecondes" doit être un nombre supérieur à 0',
    );
  }

  if (source.type !== "youtube") {
    addError(
      `source.json : type de source non pris en charge actuellement : "${source.type}"`,
    );
  }
}

for (const locale of locales) {
  const content = localizedContent[locale];
  const filename = `${locale}.json`;

  if (!content) {
    continue;
  }

  requireString(content, "slug", filename);
  requireString(content, "titre", filename);
  requireString(content, "description", filename);
  requireString(content, "descriptionMediation", filename);
  requireArray(content, "tags", filename);

  if (
    !content.ficheSynthetique ||
    typeof content.ficheSynthetique !== "object"
  ) {
    addError(`${filename} : "ficheSynthetique" est obligatoire`);
  } else {
    requireArray(
      content.ficheSynthetique,
      "essentiel",
      filename,
    );

    requireArray(
      content.ficheSynthetique,
      "aPrevoir",
      filename,
    );

    requireArray(
      content.ficheSynthetique,
      "pointsVigilance",
      filename,
    );

    requireArray(
      content.ficheSynthetique,
      "comprendre",
      filename,
    );
  }

  if (!content.audio || typeof content.audio !== "object") {
    addError(`${filename} : "audio" est obligatoire`);
  } else if (
    content.audio.resume !== undefined &&
    (
      typeof content.audio.resume !== "string" ||
      content.audio.resume.trim() === ""
    )
  ) {
    addError(
      `${filename} : "audio.resume" doit être une chaîne non vide s’il est renseigné`,
    );
  }
}

if (maintenance) {
  const nullableFields = [
    "derniereVerificationSource",
    "statutSource",
    "derniereRevisionContenu",
    "prochaineRevision",
  ];

  for (const field of nullableFields) {
    const value = maintenance[field];

    if (value !== null && typeof value !== "string") {
      addError(
        `maintenance.json : "${field}" doit être une chaîne ou null`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error(`\nÉchec de validation : ${ficheId}\n`);

  for (const error of errors) {
    console.error(`- ${error}`);
  }

  console.error(`\n${errors.length} erreur(s) détectée(s).\n`);
  process.exit(1);
}

console.log(`Validation réussie : ${ficheId}`);