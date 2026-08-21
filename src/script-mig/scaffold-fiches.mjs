import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT_FR = path.join(__dirname, "fiches.json");
const INPUT_EN = path.join(__dirname, "fiches.en.json");
const INPUT_IT = path.join(__dirname, "fiches.it.json");

const OUTPUT_ROOT = path.resolve(
  __dirname,
  "..",
  "content",
  "fiches",
);

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fichier introuvable : ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(
    filePath,
    `${JSON.stringify(value, null, 2)}\n`,
    "utf8",
  );
}

function ensureNewDirectory(dirPath) {
  if (fs.existsSync(dirPath)) {
    throw new Error(
      `Le dossier existe déjà et ne sera pas écrasé : ${dirPath}`,
    );
  }

  fs.mkdirSync(dirPath, { recursive: true });
}

function buildTranslationMap(data, lang) {
  const translations = data.translations;

  if (!Array.isArray(translations)) {
    throw new Error(
      `Le fichier ${lang} ne contient pas de tableau "translations".`,
    );
  }

  const map = new Map();

  for (const translation of translations) {
    if (!translation.id) {
      throw new Error(
        `Une traduction ${lang} ne possède pas d'id.`,
      );
    }

    if (map.has(translation.id)) {
      throw new Error(
        `ID dupliqué dans les traductions ${lang} : ${translation.id}`,
      );
    }

    map.set(translation.id, translation);
  }

  return map;
}

function getSlug(entry, id, lang, warnings) {
  const slug = entry?.slug;

  if (typeof slug !== "string" || slug.trim() === "") {
    warnings.push(
      `${id} : slug ${lang} manquant`,
    );

    return "";
  }

  return slug.trim();
}

function emptySummary() {
  return {
    essentiel: [],
    aPrevoir: [],
    pointsVigilance: [],
    comprendre: [],
  };
}

function emptyMaintenance() {
  return {
    derniereVerificationSource: null,
    statutSource: null,
    derniereRevisionContenu: null,
    prochaineRevision: null,
  };
}

function emptySource() {
  return {
    type: "youtube",
    url: "",
    videoId: "",
    auteur: "",
    auteurUrl: "",
  };
}

function emptySimpleLocale(slug) {
  return {
    slug,
    titre: "",
    description: "",
    descriptionMediation: "",
    tags: [],
    ficheSynthetique: emptySummary(),
    audio: {},
  };
}

function emptyMultiServiceLocale(slug) {
  return {
    slug,
    titre: "",
    serviceQuestion: "",
    tags: [],
  };
}

function emptyServiceLocale(nom = "") {
  return {
    nom,
    description: "",
    descriptionMediation: "",
    ficheSynthetique: emptySummary(),
    audio: {},
  };
}

function scaffoldSimpleFiche({
  fiche,
  frSlug,
  enSlug,
  itSlug,
}) {
  const ficheDir = path.join(OUTPUT_ROOT, fiche.id);

  ensureNewDirectory(ficheDir);

  writeJson(
    path.join(ficheDir, "meta.json"),
    {
      id: fiche.id,
      actif: null,
      recommandable: null,
      niveau: "",
      theme: "",
      sousTheme: "",
      intentionPrincipale: "",
      intentionSecondaire: null,
      actions: [],
      blocages: [],
      devices: [],
      multiService: false,
    },
  );

  writeJson(
    path.join(ficheDir, "source.json"),
    emptySource(),
  );

  writeJson(
    path.join(ficheDir, "maintenance.json"),
    emptyMaintenance(),
  );

  writeJson(
    path.join(ficheDir, "fr.json"),
    emptySimpleLocale(frSlug),
  );

  writeJson(
    path.join(ficheDir, "en.json"),
    emptySimpleLocale(enSlug),
  );

  writeJson(
    path.join(ficheDir, "it.json"),
    emptySimpleLocale(itSlug),
  );
}

function scaffoldMultiServiceFiche({
  fiche,
  frSlug,
  enSlug,
  itSlug,
  enTranslation,
  itTranslation,
}) {
  if (!Array.isArray(fiche.services) || fiche.services.length === 0) {
    throw new Error(
      `${fiche.id} est déclarée multi-service mais ne possède aucun service.`,
    );
  }

  if (
    typeof fiche.serviceDefaut !== "string" ||
    fiche.serviceDefaut.trim() === ""
  ) {
    throw new Error(
      `${fiche.id} est multi-service mais serviceDefaut est absent.`,
    );
  }

  const serviceIds = fiche.services.map(
    (service) => service.id,
  );

  if (serviceIds.some((id) => !id)) {
    throw new Error(
      `${fiche.id} contient un service sans id.`,
    );
  }

  if (new Set(serviceIds).size !== serviceIds.length) {
    throw new Error(
      `${fiche.id} contient des IDs de services dupliqués.`,
    );
  }

  if (!serviceIds.includes(fiche.serviceDefaut)) {
    throw new Error(
      `${fiche.id} : serviceDefaut "${fiche.serviceDefaut}" ne correspond à aucun service.`,
    );
  }

  const ficheDir = path.join(OUTPUT_ROOT, fiche.id);

  ensureNewDirectory(ficheDir);

  writeJson(
    path.join(ficheDir, "meta.json"),
    {
      id: fiche.id,
      actif: null,
      recommandable: null,
      niveau: "",
      theme: "",
      sousTheme: "",
      intentionPrincipale: "",
      intentionSecondaire: null,
      actions: [],
      blocages: [],
      devices: [],
      multiService: true,
      serviceDefaut: fiche.serviceDefaut,
      services: serviceIds,
    },
  );

  writeJson(
    path.join(ficheDir, "maintenance.json"),
    emptyMaintenance(),
  );

  writeJson(
    path.join(ficheDir, "fr.json"),
    emptyMultiServiceLocale(frSlug),
  );

  writeJson(
    path.join(ficheDir, "en.json"),
    emptyMultiServiceLocale(enSlug),
  );

  writeJson(
    path.join(ficheDir, "it.json"),
    emptyMultiServiceLocale(itSlug),
  );

  const servicesRoot = path.join(
    ficheDir,
    "services",
  );

  fs.mkdirSync(
    servicesRoot,
    { recursive: true },
  );

  for (const service of fiche.services) {
    const serviceDir = path.join(
      servicesRoot,
      service.id,
    );

    fs.mkdirSync(
      serviceDir,
      { recursive: true },
    );

    const frNom =
      typeof service.nom === "string"
        ? service.nom
        : "";

    const enNom =
      typeof enTranslation?.services?.[service.id]?.nom === "string"
        ? enTranslation.services[service.id].nom
        : frNom;

    const itNom =
      typeof itTranslation?.services?.[service.id]?.nom === "string"
        ? itTranslation.services[service.id].nom
        : frNom;

    writeJson(
      path.join(serviceDir, "source.json"),
      emptySource(),
    );

    writeJson(
      path.join(serviceDir, "fr.json"),
      emptyServiceLocale(frNom),
    );

    writeJson(
      path.join(serviceDir, "en.json"),
      emptyServiceLocale(enNom),
    );

    writeJson(
      path.join(serviceDir, "it.json"),
      emptyServiceLocale(itNom),
    );
  }
}

function main() {
  console.log("LFT — scaffold du corpus pédagogique");
  console.log("");

  const frData = readJson(INPUT_FR);
  const enData = readJson(INPUT_EN);
  const itData = readJson(INPUT_IT);

  if (!Array.isArray(frData.fiches)) {
    throw new Error(
      'Le fichier FR ne contient pas de tableau "fiches".',
    );
  }

  const enTranslations = buildTranslationMap(
    enData,
    "EN",
  );

  const itTranslations = buildTranslationMap(
    itData,
    "IT",
  );

  const fiches = frData.fiches;

  const ids = fiches.map(
    (fiche) => fiche.id,
  );

  if (ids.some((id) => !id)) {
    throw new Error(
      "Une fiche FR ne possède pas d'id.",
    );
  }

  if (new Set(ids).size !== ids.length) {
    throw new Error(
      "Le corpus FR contient des IDs de fiches dupliqués.",
    );
  }

  const warnings = [];

  console.log(
    `${fiches.length} fiches détectées dans le fichier FR.`,
  );
  console.log("");

  let simpleCount = 0;
  let multiServiceCount = 0;

  for (const fiche of fiches) {
    const id = fiche.id;

    const enTranslation =
      enTranslations.get(id);

    const itTranslation =
      itTranslations.get(id);

    if (!enTranslation) {
      warnings.push(
        `${id} : traduction EN absente`,
      );
    }

    if (!itTranslation) {
      warnings.push(
        `${id} : traduction IT absente`,
      );
    }

    const frSlug = getSlug(
      fiche,
      id,
      "FR",
      warnings,
    );

    const enSlug = getSlug(
      enTranslation,
      id,
      "EN",
      warnings,
    );

    const itSlug = getSlug(
      itTranslation,
      id,
      "IT",
      warnings,
    );

    if (fiche.multiService === true) {
      scaffoldMultiServiceFiche({
        fiche,
        frSlug,
        enSlug,
        itSlug,
        enTranslation,
        itTranslation,
      });

      multiServiceCount += 1;

      console.log(
        `[CREATE] ${id} — multi-service — ${fiche.services.length} service(s)`,
      );
    } else {
      scaffoldSimpleFiche({
        fiche,
        frSlug,
        enSlug,
        itSlug,
      });

      simpleCount += 1;

      console.log(
        `[CREATE] ${id} — simple`,
      );
    }

    console.log(`         FR ${frSlug || "[MISSING]"}`);
    console.log(`         EN ${enSlug || "[MISSING]"}`);
    console.log(`         IT ${itSlug || "[MISSING]"}`);
  }

  console.log("");
  console.log("Scaffold terminé.");
  console.log(
    `Fiches simples       : ${simpleCount}`,
  );
  console.log(
    `Fiches multi-service : ${multiServiceCount}`,
  );
  console.log(
    `Total                 : ${fiches.length}`,
  );

  if (warnings.length > 0) {
    console.log("");
    console.log(
      `Warnings             : ${warnings.length}`,
    );

    for (const warning of warnings) {
      console.log(`[WARNING] ${warning}`);
    }
  }

  console.log("");
  console.log(
    `Sortie : ${OUTPUT_ROOT}`,
  );
}

try {
  main();
} catch (error) {
  console.error("");
  console.error("ERREUR DE SCAFFOLD");
  console.error(
    error instanceof Error
      ? error.message
      : error,
  );
  process.exitCode = 1;
}