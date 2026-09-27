import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Le contrôle ciblé et le contrôle global partagent le même contrat.
export function validateFiche(ficheId, corpusDirectory = path.resolve("src/content/fiches")) {
  const ficheDirectory = path.join(corpusDirectory, ficheId);

  const errors = [];
  const locales = ["fr", "en", "it"];

  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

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
      const value = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (!isObject(value)) {
        addError(`${label} : la racine JSON doit être un objet`);
        return null;
      }
      return value;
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
    } else if (object[field].some((item) => typeof item !== "string")) {
      addError(`${filename} : chaque élément de "${field}" doit être une chaîne`);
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
      !Number.isFinite(source.dureeSecondes) ||
      source.dureeSecondes <= 0
    ) {
      addError(
        `${filename} : "dureeSecondes" est obligatoire et doit être un nombre fini supérieur à 0`,
      );
    }
  }

  function validateSummary(content, filename) {
    if (
      !isObject(content.ficheSynthetique)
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
    if (!isObject(content.audio)) {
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
    } else if (
      typeof content.audio.resume === "string" &&
      content.audio.resume.startsWith("/")
    ) {
      const publicDirectory = path.resolve("public");
      const assetPath = path.resolve(
        publicDirectory,
        `.${content.audio.resume}`,
      );

      if (
        !assetPath.startsWith(`${publicDirectory}${path.sep}`) ||
        !fs.existsSync(assetPath)
      ) {
        addError(
          `${filename} : fichier audio absent pour "audio.resume" (${content.audio.resume})`,
        );
      }
    }
  }

  function validateOfficialLink(content, filename) {
    if (content.officialLink === undefined) return;
    if (!isObject(content.officialLink)) {
      addError(`${filename} : "officialLink" doit être un objet`);
      return;
    }
    requireString(content.officialLink, "label", `${filename} / officialLink`);
    requireString(content.officialLink, "url", `${filename} / officialLink`);
    if (typeof content.officialLink.url === "string" && content.officialLink.url.trim() !== "") {
      try {
        const url = new URL(content.officialLink.url);
        if (url.protocol !== "https:" || url.username || url.password) {
          addError(`${filename} : "officialLink.url" doit être une URL HTTPS valide`);
        }
      } catch {
        addError(`${filename} : "officialLink.url" doit être une URL HTTPS valide`);
      }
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
      validateOfficialLink(content, filename);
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

    if (new Set(meta.services).size !== meta.services.length) {
      addError('meta.json : "services" contient des doublons');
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
        validateOfficialLink(content, contentLabel);
        validateAudio(content, contentLabel);
      }
    }
  }

  if (!fs.existsSync(ficheDirectory)) {
    return [`fiche introuvable : ${ficheId}`];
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
    if (meta.intentionSecondaire !== null && typeof meta.intentionSecondaire !== "string") {
      addError('meta.json : "intentionSecondaire" doit être une chaîne ou null');
    }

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

  return errors;
}

export function validateCorpus(corpusDirectory = path.resolve("src/content/fiches")) {
  const errors = [];
  const ids = fs.readdirSync(corpusDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  if (ids.length === 0) errors.push("Corpus vide");
  const slugs = { fr: new Map(), en: new Map(), it: new Map() };
  for (const id of ids) {
    errors.push(...validateFiche(id, corpusDirectory).map((error) => `${id} / ${error}`));
    for (const locale of Object.keys(slugs)) {
      // Les erreurs de fichier, de racine et de slug sont déjà diagnostiquées ci-dessus.
      let content;
      try { content = JSON.parse(fs.readFileSync(path.join(corpusDirectory, id, `${locale}.json`), "utf8")); }
      catch { continue; }
      if (typeof content?.slug !== "string" || !content.slug.trim()) continue;
      const slug = content.slug.trim(); // Même normalisation que le loader.
      const previous = slugs[locale].get(slug);
      if (previous) errors.push(`${id} / ${locale}.json : slug "${slug}" déjà utilisé par ${previous}`);
      slugs[locale].set(slug, id);
    }
  }
  return { errors, count: ids.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const [target, ...extra] = process.argv.slice(2);
    if (!target || extra.length || (target !== "--all" && !/^fiche-\d+$/.test(target))) {
      throw new Error("Usage : node scripts/check-data/check-fiche.mjs <fiche-id> | --all");
    }
    const result = target === "--all"
      ? validateCorpus()
      : { errors: validateFiche(target), count: 1 };
    if (result.errors.length) {
      console.error(result.errors.map((error) => `- ${error}`).join("\n"));
      console.error(`Données : ${result.errors.length} erreur(s).`);
      process.exitCode = 1;
    } else {
      console.log(`Données : ${result.count} fiche(s) validée(s) (${target}).`);
    }
  } catch (error) {
    console.error(`Données : ${error.message}`);
    process.exitCode = 1;
  }
}
