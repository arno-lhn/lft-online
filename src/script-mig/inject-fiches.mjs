import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FR_SOURCE = path.join(__dirname, "fiches.json");
const EN_SOURCE = path.join(__dirname, "fiches.en.json");
const IT_SOURCE = path.join(__dirname, "fiches.it.json");

const OUTPUT_ROOT = path.resolve(
  __dirname,
  "../content/fiches",
);

const LOCALES = ["fr", "en", "it"];

// Mode volontairement ciblé pour le premier test.
//
// Exemple :
// node src/script-mig/inject-fiches.mjs fiche-002 fiche-031
//
// Sans ID fourni, le script REFUSE pour l'instant de traiter tout le corpus.
// On ouvrira volontairement ce verrou une fois le test validé.

// -----------------------------------------------------------------------------
// Helpers fichiers
// -----------------------------------------------------------------------------

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fichier introuvable : ${filePath}`);
  }

  return JSON.parse(
    fs.readFileSync(filePath, "utf8"),
  );
}

function writeJson(filePath, data) {
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Le fichier cible n'existe pas : ${filePath}`,
    );
  }

  fs.writeFileSync(
    filePath,
    `${JSON.stringify(data, null, 2)}\n`,
    "utf8",
  );
}

function requireDirectory(directoryPath) {
  if (!fs.existsSync(directoryPath)) {
    throw new Error(
      `Le dossier cible n'existe pas : ${directoryPath}`,
    );
  }

  if (!fs.statSync(directoryPath).isDirectory()) {
    throw new Error(
      `Le chemin n'est pas un dossier : ${directoryPath}`,
    );
  }
}

// -----------------------------------------------------------------------------
// Helpers données
// -----------------------------------------------------------------------------

function asString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function asNullableString(value) {
  const normalized = asString(value);
  return normalized || null;
}

function asArray(value) {
  return Array.isArray(value)
    ? [...value]
    : [];
}

function asBoolean(value, fallback = null) {
  return typeof value === "boolean"
    ? value
    : fallback;
}

function normalizeSummary(summary) {
  return {
    essentiel: asArray(summary?.essentiel),
    aPrevoir: asArray(summary?.aPrevoir),
    pointsVigilance: asArray(
      summary?.pointsVigilance,
    ),
    comprendre: asArray(summary?.comprendre),
  };
}

function normalizeAudio(resumeAudio) {
  const resume = asString(resumeAudio);

  return resume
    ? { resume }
    : {};
}

function extractYoutubeVideoId(url) {
  const value = asString(url);

  if (!value) {
    return "";
  }

  try {
    const parsed = new URL(value);

    if (parsed.hostname === "youtu.be") {
      return parsed.pathname
        .replace(/^\/+/, "")
        .split("/")[0];
    }

    if (
      parsed.hostname === "youtube.com" ||
      parsed.hostname === "www.youtube.com" ||
      parsed.hostname === "m.youtube.com"
    ) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v") ?? "";
      }

      const parts = parsed.pathname
        .split("/")
        .filter(Boolean);

      if (
        ["embed", "shorts", "live"].includes(
          parts[0],
        )
      ) {
        return parts[1] ?? "";
      }
    }
  } catch {
    return "";
  }

  return "";
}

function parseDurationSeconds(value) {
  const text = asString(value)
    .toLowerCase()
    .replaceAll(",", " ");

  if (!text) {
    return undefined;
  }

  // Les valeurs purement éditoriales comme
  // "Guide textuel" ne doivent pas être converties.
  const hourMatch = text.match(
    /(\d+)\s*(?:heure|heures|hour|hours|ora|ore)/,
  );

  const minuteMatch = text.match(
    /(\d+)\s*(?:minute|minutes|minuto|minuti|min)\b/,
  );

  const secondMatch = text.match(
    /(\d+)\s*(?:seconde|secondes|second|seconds|secondo|secondi|sec)\b/,
  );

  if (
    !hourMatch &&
    !minuteMatch &&
    !secondMatch
  ) {
    return undefined;
  }

  const hours = hourMatch
    ? Number(hourMatch[1])
    : 0;

  const minutes = minuteMatch
    ? Number(minuteMatch[1])
    : 0;

  const seconds = secondMatch
    ? Number(secondMatch[1])
    : 0;

  const total =
    hours * 3600 +
    minutes * 60 +
    seconds;

  return total > 0
    ? total
    : undefined;
}

function buildSource({
  videoYoutube,
  auteur,
  auteurUrl,
  duree,
}) {
  const url = asString(videoYoutube);
  const videoId =
    extractYoutubeVideoId(url);

  const source = {
    type: "youtube",
    url,
    videoId,
    auteur: asString(auteur),
    auteurUrl: asString(auteurUrl),
  };

  const dureeSecondes =
    parseDurationSeconds(duree);

  if (dureeSecondes !== undefined) {
    source.dureeSecondes =
      dureeSecondes;
  }

  return source;
}

// -----------------------------------------------------------------------------
// Chargement du legacy
// -----------------------------------------------------------------------------

const frData = readJson(FR_SOURCE);
const enData = readJson(EN_SOURCE);
const itData = readJson(IT_SOURCE);

if (!Array.isArray(frData.fiches)) {
  throw new Error(
    "fiches.json ne contient pas de tableau `fiches`.",
  );
}

if (!Array.isArray(enData.translations)) {
  throw new Error(
    "fiches.en.json ne contient pas de tableau `translations`.",
  );
}

if (!Array.isArray(itData.translations)) {
  throw new Error(
    "fiches.it.json ne contient pas de tableau `translations`.",
  );
}

const frById = new Map(
  frData.fiches.map((fiche) => [
    fiche.id,
    fiche,
  ]),
);

const translationsByLocale = {
  en: new Map(
    enData.translations.map((fiche) => [
      fiche.id,
      fiche,
    ]),
  ),

  it: new Map(
    itData.translations.map((fiche) => [
      fiche.id,
      fiche,
    ]),
  ),
};

// -----------------------------------------------------------------------------
// Résolution des contenus localisés
// -----------------------------------------------------------------------------

function getLocalizedFiche(
  fiche,
  locale,
) {
  if (locale === "fr") {
    return fiche;
  }

  const translation =
    translationsByLocale[locale].get(
      fiche.id,
    );

  if (!translation) {
    console.warn(
      `[WARN] ${fiche.id} : traduction ${locale.toUpperCase()} absente.`,
    );

    return null;
  }

  return translation;
}

function getServiceCollection(fiche) {
  if (!fiche?.services) {
    return [];
  }

  if (Array.isArray(fiche.services)) {
    return fiche.services;
  }

  if (
    typeof fiche.services === "object"
  ) {
    return Object.entries(
      fiche.services,
    ).map(([id, service]) => ({
      id,
      ...service,
    }));
  }

  return [];
}

function getServiceById(
  fiche,
  serviceId,
) {
  return getServiceCollection(
    fiche,
  ).find(
    (service) =>
      service.id === serviceId,
  );
}

// -----------------------------------------------------------------------------
// Construction meta.json
// -----------------------------------------------------------------------------

function injectMeta(
  fiche,
  ficheDirectory,
) {
  const metaPath = path.join(
    ficheDirectory,
    "meta.json",
  );

  const existingMeta =
    readJson(metaPath);

  const multiService =
    fiche.multiService === true;

  const meta = {
    id: fiche.id,
    actif: asBoolean(
      fiche.actif,
      existingMeta.actif,
    ),

    // Ce champ n'existe pas dans le legacy.
    // On préserve donc explicitement la valeur
    // déjà présente au lieu d'en inventer une.
    recommandable:
      existingMeta.recommandable,

    niveau: asString(fiche.niveau),
    theme: asString(fiche.theme),
    sousTheme: asString(
      fiche.sousTheme,
    ),

    intentionPrincipale:
      asString(
        fiche.intentionPrincipale,
      ),

    intentionSecondaire:
      asNullableString(
        fiche.intentionSecondaire,
      ),

    actions: asArray(fiche.action),
    blocages: asArray(fiche.blocage),
    devices: asArray(fiche.device),

    multiService,
  };

  if (multiService) {
    const services =
      getServiceCollection(fiche);

    const serviceIds =
      services.map((service) =>
        asString(service.id),
      );

    meta.serviceDefaut =
      asString(fiche.serviceDefaut);

    meta.services = serviceIds;

    if (
      !serviceIds.includes(
        meta.serviceDefaut,
      )
    ) {
      throw new Error(
        `${fiche.id} : serviceDefaut "${meta.serviceDefaut}" absent de services.`,
      );
    }
  }

  writeJson(metaPath, meta);

  if (
    existingMeta.recommandable ===
      null ||
    existingMeta.recommandable ===
      undefined
  ) {
    console.warn(
      `[WARN] ${fiche.id} : recommandable n'existe pas dans le legacy et reste non défini.`,
    );
  }
}

// -----------------------------------------------------------------------------
// Injection fiche simple
// -----------------------------------------------------------------------------

function injectSimpleFiche(
  fiche,
  ficheDirectory,
) {
  const sourcePath = path.join(
    ficheDirectory,
    "source.json",
  );

  writeJson(
    sourcePath,
    buildSource(fiche),
  );

  for (const locale of LOCALES) {
    const localized =
      getLocalizedFiche(
        fiche,
        locale,
      );

    if (!localized) {
      continue;
    }

    const localePath = path.join(
      ficheDirectory,
      `${locale}.json`,
    );

    const slug =
      asString(localized.slug);

    if (!slug) {
      console.warn(
        `[WARN] ${fiche.id} : slug ${locale.toUpperCase()} vide.`,
      );
    }

    const content = {
      slug,
      titre: asString(
        localized.titre,
      ),

      description: asString(
        localized.description,
      ),

      tags: asArray(
        localized.tags?.length
          ? localized.tags
          : fiche.tags,
      ),

      ficheSynthetique:
        normalizeSummary(
          localized.ficheSynthetique,
        ),

      audio: normalizeAudio(
        localized.resumeAudio,
      ),
    };

    writeJson(
      localePath,
      content,
    );
  }
}

// -----------------------------------------------------------------------------
// Injection fiche multi-service
// -----------------------------------------------------------------------------

function injectMultiServiceFiche(
  fiche,
  ficheDirectory,
) {
  const frServices =
    getServiceCollection(fiche);

  if (frServices.length === 0) {
    throw new Error(
      `${fiche.id} : fiche multi-service sans services.`,
    );
  }

  // ---------------------------------------------------------------------------
  // Contenus racine
  // ---------------------------------------------------------------------------

  for (const locale of LOCALES) {
    const localized =
      getLocalizedFiche(
        fiche,
        locale,
      );

    if (!localized) {
      continue;
    }

    const localePath = path.join(
      ficheDirectory,
      `${locale}.json`,
    );

    const content = {
      slug: asString(
        localized.slug,
      ),

      titre: asString(
        localized.titre,
      ),

      serviceQuestion:
        asString(
          localized.serviceQuestion,
        ) ||
        asString(
          fiche.serviceQuestion,
        ),

      tags: asArray(
        localized.tags?.length
          ? localized.tags
          : fiche.tags,
      ),
    };

    writeJson(
      localePath,
      content,
    );
  }

  // ---------------------------------------------------------------------------
  // Contenus propres aux services
  // ---------------------------------------------------------------------------

  for (const frService of frServices) {
    const serviceId =
      asString(frService.id);

    if (!serviceId) {
      throw new Error(
        `${fiche.id} : service sans id.`,
      );
    }

    const serviceDirectory =
      path.join(
        ficheDirectory,
        "services",
        serviceId,
      );

    requireDirectory(
      serviceDirectory,
    );

    const sourcePath = path.join(
      serviceDirectory,
      "source.json",
    );

    writeJson(
      sourcePath,
      buildSource(frService),
    );

    for (const locale of LOCALES) {
      const localizedFiche =
        getLocalizedFiche(
          fiche,
          locale,
        );

      if (!localizedFiche) {
        continue;
      }

      const localizedService =
        locale === "fr"
          ? frService
          : getServiceById(
              localizedFiche,
              serviceId,
            );

      if (!localizedService) {
        console.warn(
          `[WARN] ${fiche.id}/${serviceId} : contenu ${locale.toUpperCase()} absent.`,
        );

        continue;
      }

      const servicePath =
        path.join(
          serviceDirectory,
          `${locale}.json`,
        );

      // Le nom du service peut ne pas être
      // traduit dans les overlays legacy.
      // Dans ce cas, le nom FR est conservé.
      const nom =
        asString(
          localizedService.nom,
        ) ||
        asString(frService.nom);

      const content = {
        nom,

        description:
          asString(
            localizedService.description,
          ),

        ficheSynthetique:
          normalizeSummary(
            localizedService
              .ficheSynthetique,
          ),

        audio:
          normalizeAudio(
            localizedService.resumeAudio,
          ),
      };

      writeJson(
        servicePath,
        content,
      );
    }
  }
}

// -----------------------------------------------------------------------------
// Injection d'une fiche
// -----------------------------------------------------------------------------

function injectFiche(id) {
  const fiche =
    frById.get(id);

  if (!fiche) {
    throw new Error(
      `Fiche legacy introuvable : ${id}`,
    );
  }

  const ficheDirectory =
    path.join(
      OUTPUT_ROOT,
      id,
    );

  requireDirectory(
    ficheDirectory,
  );

  const multiService =
    fiche.multiService === true;

  console.log(
    `\n[INJECT] ${id} — ${
      multiService
        ? "multi-service"
        : "simple"
    }`,
  );

  injectMeta(
    fiche,
    ficheDirectory,
  );

  if (multiService) {
    injectMultiServiceFiche(
      fiche,
      ficheDirectory,
    );
  } else {
    injectSimpleFiche(
      fiche,
      ficheDirectory,
    );
  }

  console.log(
    `[OK] ${id}`,
  );
}

// -----------------------------------------------------------------------------
// Exécution
// -----------------------------------------------------------------------------
const args = process.argv
  .slice(2)
  .map((value) => value.trim())
  .filter(Boolean);

let requestedIds;

if (args.includes("--all")) {
  requestedIds = [...frById.keys()].sort();

  console.log(
    `Injection globale : ${requestedIds.length} fiches.`,
  );
} else {
  requestedIds = args;

  if (requestedIds.length === 0) {
    console.error(
      [
        "",
        "Aucune fiche demandée.",
        "",
        "Injection ciblée :",
        "node src/script-mig/inject-fiches.mjs fiche-002",
        "",
        "Injection globale :",
        "node src/script-mig/inject-fiches.mjs --all",
        "",
      ].join("\n"),
    );

    process.exit(1);
  }
}

const uniqueIds = [
  ...new Set(requestedIds),
];

console.log(
  `Fiches à traiter : ${uniqueIds.length}`,
);

for (const id of uniqueIds) {
  injectFiche(id);
}

console.log(
  `\nInjection terminée : ${uniqueIds.length} fiche(s) traitée(s).`,
);