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
const locales = ["fr", "en", "it"];

function addError(message) {
  errors.push(message);
}

function readJson(directory, filename, label = filename) {
  const filePath = path.join(directory, filename);

  if (!fs.existsSync(filePath)) {
    addError(`${label} : fichier manquant`);
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    addError(`${label} : JSON invalide`);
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

function validateOptionalStringArray(object, field, filename) {
  const value = object?.[field];

  if (value === undefined) {
    return;
  }

  if (!Array.isArray(value)) {
    addError(`${filename} : "${field}" doit être un tableau s’il est renseigné`);
    return;
  }

  if (
    value.some(
      (item) => typeof item !== "string" || item.trim() === "",
    )
  ) {
    addError(
      `${filename} : chaque valeur de "${field}" doit être une chaîne non vide`,
    );
  }
}

function validateSource(source, filename) {
  requireString(source, "type", filename);
  requireString(source, "url", filename);
  requireString(source, "videoId", filename);
  requireString(source, "auteur", filename);
  requireString(source, "auteurUrl", filename);

  if (source.type !== "youtube") {
    addError(
      `${filename} : type de source non pris en charge actuellement : "${source.type}"`,
    );
  }

  if (
    typeof source.dureeSecondes !== "number" ||
    source.dureeSecondes <= 0
  ) {
    addError(
      `${filename} : "dureeSecondes" est obligatoire et doit être un nombre supérieur à 0`,
    );
  }
}

function validateSummary(content, filename) {
  if (
    !content.ficheSynthetique ||
    typeof content.ficheSynthetique !== "object"
  ) {
    addError(`${filename} : "ficheSynthetique" est obligatoire`);
  } else {
    requireArray(content.ficheSynthetique, "essentiel", filename);
    requireArray(content.ficheSynthetique, "aPrevoir", filename);
    requireArray(content.ficheSynthetique, "pointsVigilance", filename);
    requireArray(content.ficheSynthetique, "comprendre", filename);
  }
}

function validateAudio(content, filename) {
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

function validateSimpleFiche(meta) {
  if (meta.multiService !== false) {
    addError("meta.json : une fiche simple doit avoir multiService: false");
    return;
  }

  const source = readJson(ficheDirectory, "source.json");

  if (source) {
    validateSource(source, "source.json");
  }

  for (const locale of locales) {
    const filename = `${locale}.json`;
    const content = readJson(ficheDirectory, filename);

    if (!content) {
      continue;
    }

    requireString(content, "slug", filename);
    requireString(content, "titre", filename);
    requireString(content, "description", filename);
    requireArray(content, "tags", filename);
    validateOptionalStringArray(content, "searchIntentions", filename);
    validateSummary(content, filename);
    validateAudio(content, filename);
  }
}

function validateMultiServiceFiche(meta) {
  requireString(meta, "serviceDefaut", "meta.json");
  requireArray(meta, "services", "meta.json");

  if (Array.isArray(meta.services) && meta.services.length === 0) {
    addError('meta.json : "services" doit contenir au moins un service');
  }

  if (
    Array.isArray(meta.services) &&
    typeof meta.serviceDefaut === "string" &&
    meta.serviceDefaut.trim() !== "" &&
    !meta.services.includes(meta.serviceDefaut)
  ) {
    addError(
      `meta.json : le service par défaut "${meta.serviceDefaut}" n’est pas présent dans "services"`,
    );
  }

  for (const locale of locales) {
    const filename = `${locale}.json`;
    const content = readJson(ficheDirectory, filename);

    if (!content) {
      continue;
    }

    requireString(content, "slug", filename);
    requireString(content, "titre", filename);
    requireString(content, "serviceQuestion", filename);
    requireArray(content, "tags", filename);
    validateOptionalStringArray(content, "searchIntentions", filename);
  }

  if (!Array.isArray(meta.services)) {
    return;
  }

  for (const serviceId of meta.services) {
    if (typeof serviceId !== "string" || serviceId.trim() === "") {
      addError('meta.json : chaque valeur de "services" doit être une chaîne non vide');
      continue;
    }

    const serviceDirectory = path.join(
      ficheDirectory,
      "services",
      serviceId,
    );
    const serviceLabel = `${ficheId} / ${serviceId}`;

    if (!fs.existsSync(serviceDirectory)) {
      addError(`${serviceLabel} : dossier manquant`);
      continue;
    }

    const sourceLabel = `${serviceLabel} / source.json`;
    const source = readJson(serviceDirectory, "source.json", sourceLabel);

    if (source) {
      validateSource(source, sourceLabel);
    }

    for (const locale of locales) {
      const filename = `${locale}.json`;
      const contentLabel = `${serviceLabel} / ${filename}`;
      const content = readJson(serviceDirectory, filename, contentLabel);

      if (!content) {
        continue;
      }

      requireString(content, "nom", contentLabel);
      requireString(content, "description", contentLabel);
      validateSummary(content, contentLabel);
      validateAudio(content, contentLabel);
    }
  }
}

if (!fs.existsSync(ficheDirectory)) {
  console.error(`Erreur : fiche introuvable : ${ficheId}`);
  process.exit(1);
}

const meta = readJson(ficheDirectory, "meta.json");
const maintenance = readJson(ficheDirectory, "maintenance.json");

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

  if (meta.multiService === true) {
    validateMultiServiceFiche(meta);
  } else {
    validateSimpleFiche(meta);
  }
}

if (maintenance) {
  const nullableFields = [
    "derniereVerificationSource",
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
