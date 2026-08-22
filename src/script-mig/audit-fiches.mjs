import fs from "node:fs";
import path from "node:path";

const corpusDirectory = path.resolve("src", "content", "fiches");
const outputFile = path.resolve("src", "script-mig", "audit-fiches.csv");
const locales = ["fr", "en", "it"];

const columns = [
  "id",
  "type",
  "locale",
  "slug",
  "titre",
  "actif",
  "recommandable",
  "niveau",
  "theme",
  "sousTheme",
  "intentionPrincipale",
  "intentionSecondaire",
  "actions_count",
  "blocages_count",
  "devices_count",
  "tags_count",
  "description",
  "essentiel_count",
  "aPrevoir_count",
  "pointsVigilance_count",
  "comprendre_count",
  "audio_resume",
  "source_url",
  "source_videoId",
  "source_auteur",
  "source_auteurUrl",
  "service_id",
  "service_nom",
  "statut_global",
  "a_traiter",
];

const rows = [];
const structuralAnomalies = new Set();
const counters = {
  totalFiches: 0,
  simpleFiches: 0,
  multiServiceFiches: 0,
  servicesAnalyzed: 0,
  recommandableNull: 0,
  emptyTitles: 0,
  emptyDescriptions: 0,
};

function isBlank(value) {
  return value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0);
}

function valueOrEmpty(value) {
  return value === undefined || value === null ? "" : value;
}

function arrayCount(value) {
  return Array.isArray(value) ? value.length : "";
}

function addToTreat(list, field, value) {
  if (isBlank(value) && !list.includes(field)) {
    list.push(field);
  }
}

function addStructural(anomalies, message) {
  if (!anomalies.includes(message)) {
    anomalies.push(message);
  }

  structuralAnomalies.add(message);
}

function readJson(filePath, anomalies, label) {
  if (!fs.existsSync(filePath)) {
    addStructural(anomalies, `${label} : fichier manquant`);
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    addStructural(anomalies, `${label} : JSON invalide`);
    return null;
  }
}

function validateSourceStructure(source, anomalies, label) {
  if (source && !isBlank(source.url) && isBlank(source.videoId)) {
    addStructural(
      anomalies,
      `${label} : URL vidéo renseignée mais videoId absent`,
    );
  }
}

function createRow({
  folderId,
  type,
  locale,
  meta,
  rootContent,
  detailContent,
  source,
  serviceId = "",
  serviceName = "",
  anomalies,
}) {
  const toTreat = [];
  const summary = detailContent?.ficheSynthetique;
  const audioResume = detailContent?.audio?.resume;

  addToTreat(toTreat, "id", meta?.id);
  addToTreat(toTreat, "actif", meta?.actif);
  addToTreat(toTreat, "recommandable", meta?.recommandable);
  addToTreat(toTreat, "niveau", meta?.niveau);
  addToTreat(toTreat, "theme", meta?.theme);
  addToTreat(toTreat, "sousTheme", meta?.sousTheme);
  addToTreat(toTreat, "intentionPrincipale", meta?.intentionPrincipale);
  addToTreat(toTreat, "intentionSecondaire", meta?.intentionSecondaire);
  addToTreat(toTreat, "actions", meta?.actions);
  addToTreat(toTreat, "blocages", meta?.blocages);
  addToTreat(toTreat, "devices", meta?.devices);
  addToTreat(toTreat, "slug", rootContent?.slug);
  addToTreat(toTreat, "titre", rootContent?.titre);
  addToTreat(toTreat, "tags", rootContent?.tags);
  addToTreat(toTreat, "description", detailContent?.description);
  addToTreat(toTreat, "ficheSynthetique.essentiel", summary?.essentiel);
  addToTreat(toTreat, "ficheSynthetique.aPrevoir", summary?.aPrevoir);
  addToTreat(
    toTreat,
    "ficheSynthetique.pointsVigilance",
    summary?.pointsVigilance,
  );
  addToTreat(toTreat, "ficheSynthetique.comprendre", summary?.comprendre);
  addToTreat(toTreat, "audio.resume", audioResume);
  addToTreat(toTreat, "source.url", source?.url);
  addToTreat(toTreat, "source.videoId", source?.videoId);
  addToTreat(toTreat, "source.auteur", source?.auteur);
  addToTreat(toTreat, "source.auteurUrl", source?.auteurUrl);

  if (type === "multi-service") {
    addToTreat(toTreat, "services", meta?.services);
    addToTreat(toTreat, "serviceDefaut", meta?.serviceDefaut);
    addToTreat(toTreat, "serviceQuestion", rootContent?.serviceQuestion);
    addToTreat(toTreat, "service_id", serviceId);
    addToTreat(toTreat, "service.nom", serviceName);
  }

  const status = anomalies.length > 0
    ? "A_VERIFIER"
    : toTreat.length > 0
      ? "INCOMPLET"
      : "OK";

  return {
    id: valueOrEmpty(meta?.id || folderId),
    type,
    locale,
    slug: valueOrEmpty(rootContent?.slug),
    titre: valueOrEmpty(rootContent?.titre),
    actif: valueOrEmpty(meta?.actif),
    recommandable: valueOrEmpty(meta?.recommandable),
    niveau: valueOrEmpty(meta?.niveau),
    theme: valueOrEmpty(meta?.theme),
    sousTheme: valueOrEmpty(meta?.sousTheme),
    intentionPrincipale: valueOrEmpty(meta?.intentionPrincipale),
    intentionSecondaire: valueOrEmpty(meta?.intentionSecondaire),
    actions_count: arrayCount(meta?.actions),
    blocages_count: arrayCount(meta?.blocages),
    devices_count: arrayCount(meta?.devices),
    tags_count: arrayCount(rootContent?.tags),
    description: valueOrEmpty(detailContent?.description),
    essentiel_count: arrayCount(summary?.essentiel),
    aPrevoir_count: arrayCount(summary?.aPrevoir),
    pointsVigilance_count: arrayCount(summary?.pointsVigilance),
    comprendre_count: arrayCount(summary?.comprendre),
    audio_resume: valueOrEmpty(audioResume),
    source_url: valueOrEmpty(source?.url),
    source_videoId: valueOrEmpty(source?.videoId),
    source_auteur: valueOrEmpty(source?.auteur),
    source_auteurUrl: valueOrEmpty(source?.auteurUrl),
    service_id: serviceId,
    service_nom: serviceName,
    statut_global: status,
    a_traiter: toTreat.join(" | "),
  };
}

function auditSimpleFiche(folderId, ficheDirectory, meta, baseAnomalies) {
  counters.simpleFiches += 1;

  const sourceAnomalies = [...baseAnomalies];
  const source = readJson(
    path.join(ficheDirectory, "source.json"),
    sourceAnomalies,
    `${folderId}/source.json`,
  );
  validateSourceStructure(source, sourceAnomalies, `${folderId}/source.json`);

  for (const locale of locales) {
    const anomalies = [...sourceAnomalies];
    const filename = `${locale}.json`;
    const content = readJson(
      path.join(ficheDirectory, filename),
      anomalies,
      `${folderId}/${filename}`,
    );

    if (isBlank(content?.slug)) {
      addStructural(anomalies, `${folderId}/${filename} : slug manquant`);
    }

    if (isBlank(content?.titre)) {
      counters.emptyTitles += 1;
    }

    if (isBlank(content?.description)) {
      counters.emptyDescriptions += 1;
    }

    rows.push(createRow({
      folderId,
      type: "simple",
      locale,
      meta,
      rootContent: content,
      detailContent: content,
      source,
      anomalies,
    }));
  }
}

function auditMultiServiceFiche(folderId, ficheDirectory, meta, baseAnomalies) {
  counters.multiServiceFiches += 1;

  const rootContents = new Map();
  const rootAnomalies = new Map();

  for (const locale of locales) {
    const anomalies = [...baseAnomalies];
    const filename = `${locale}.json`;
    const content = readJson(
      path.join(ficheDirectory, filename),
      anomalies,
      `${folderId}/${filename}`,
    );

    if (isBlank(content?.slug)) {
      addStructural(anomalies, `${folderId}/${filename} : slug manquant`);
    }

    if (isBlank(content?.titre)) {
      counters.emptyTitles += 1;
    }

    rootContents.set(locale, content);
    rootAnomalies.set(locale, anomalies);
  }

  const declaredServices = Array.isArray(meta?.services)
    ? meta.services.filter(
      (serviceId) => typeof serviceId === "string" && serviceId.trim() !== "",
    )
    : [];

  if (declaredServices.length === 0) {
    addStructural(
      baseAnomalies,
      `${folderId}/meta.json : multiService=true sans services`,
    );
  }

  if (
    !isBlank(meta?.serviceDefaut) &&
    !declaredServices.includes(meta.serviceDefaut)
  ) {
    addStructural(
      baseAnomalies,
      `${folderId}/meta.json : serviceDefaut absent de meta.services`,
    );
  }

  const servicesToAudit = declaredServices.length > 0 ? declaredServices : [""];

  for (const serviceId of servicesToAudit) {
    const serviceAnomalies = [...baseAnomalies];
    const serviceDirectory = path.join(ficheDirectory, "services", serviceId);

    if (!serviceId || !fs.existsSync(serviceDirectory)) {
      addStructural(
        serviceAnomalies,
        `${folderId}/services/${serviceId || "<absent>"} : dossier manquant`,
      );
    } else {
      counters.servicesAnalyzed += 1;
    }

    const source = serviceId
      ? readJson(
        path.join(serviceDirectory, "source.json"),
        serviceAnomalies,
        `${folderId}/services/${serviceId}/source.json`,
      )
      : null;
    validateSourceStructure(
      source,
      serviceAnomalies,
      `${folderId}/services/${serviceId || "<absent>"}/source.json`,
    );

    for (const locale of locales) {
      const anomalies = [
        ...serviceAnomalies,
        ...(rootAnomalies.get(locale) ?? []),
      ];
      const filename = `${locale}.json`;
      const serviceContent = serviceId
        ? readJson(
          path.join(serviceDirectory, filename),
          anomalies,
          `${folderId}/services/${serviceId}/${filename}`,
        )
        : null;

      if (isBlank(serviceContent?.description)) {
        counters.emptyDescriptions += 1;
      }

      rows.push(createRow({
        folderId,
        type: "multi-service",
        locale,
        meta,
        rootContent: rootContents.get(locale),
        detailContent: serviceContent,
        source,
        serviceId,
        serviceName: valueOrEmpty(serviceContent?.nom),
        anomalies,
      }));
    }
  }
}

function escapeCsv(value) {
  const text = String(value ?? "");

  if (/[;"\r\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

if (!fs.existsSync(corpusDirectory)) {
  console.error(`Corpus introuvable : ${corpusDirectory}`);
  process.exit(1);
}

const ficheDirectories = fs.readdirSync(corpusDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .sort((left, right) => left.name.localeCompare(right.name, "fr"));

counters.totalFiches = ficheDirectories.length;

for (const entry of ficheDirectories) {
  const folderId = entry.name;
  const ficheDirectory = path.join(corpusDirectory, folderId);
  const baseAnomalies = [];
  const meta = readJson(
    path.join(ficheDirectory, "meta.json"),
    baseAnomalies,
    `${folderId}/meta.json`,
  );

  if (meta?.id !== folderId) {
    addStructural(
      baseAnomalies,
      `${folderId}/meta.json : id "${valueOrEmpty(meta?.id)}" différent du dossier`,
    );
  }

  if (typeof meta?.multiService !== "boolean") {
    addStructural(
      baseAnomalies,
      `${folderId}/meta.json : multiService absent ou invalide`,
    );
  }

  if (meta?.recommandable === null) {
    counters.recommandableNull += 1;
  }

  if (meta?.multiService === true) {
    auditMultiServiceFiche(folderId, ficheDirectory, meta, baseAnomalies);
  } else {
    auditSimpleFiche(folderId, ficheDirectory, meta, baseAnomalies);
  }
}

const csvLines = [
  columns.join(";"),
  ...rows.map((row) => columns.map((column) => escapeCsv(row[column])).join(";")),
];

fs.writeFileSync(outputFile, `\uFEFF${csvLines.join("\r\n")}\r\n`, "utf8");

const statusCounts = rows.reduce(
  (counts, row) => {
    counts[row.statut_global] += 1;
    return counts;
  },
  { OK: 0, INCOMPLET: 0, A_VERIFIER: 0 },
);

console.log(`Audit généré : ${path.relative(process.cwd(), outputFile)}`);
console.log(`Nombre total de fiches : ${counters.totalFiches}`);
console.log(`Nombre de fiches simples : ${counters.simpleFiches}`);
console.log(`Nombre de fiches multi-service : ${counters.multiServiceFiches}`);
console.log(`Nombre total de lignes CSV : ${rows.length}`);
console.log(`Nombre de lignes OK : ${statusCounts.OK}`);
console.log(`Nombre de lignes INCOMPLET : ${statusCounts.INCOMPLET}`);
console.log(`Nombre de lignes A_VERIFIER : ${statusCounts.A_VERIFIER}`);
console.log(`Nombre de recommandable null : ${counters.recommandableNull}`);
console.log(`Nombre de langues avec titre vide : ${counters.emptyTitles}`);
console.log(`Nombre de langues avec description vide : ${counters.emptyDescriptions}`);
console.log(`Nombre de services analysés : ${counters.servicesAnalyzed}`);

if (structuralAnomalies.size === 0) {
  console.log("Anomalies structurelles : aucune");
} else {
  console.log("Anomalies structurelles :");

  for (const anomaly of [...structuralAnomalies].sort((left, right) =>
    left.localeCompare(right, "fr")
  )) {
    console.log(`- ${anomaly}`);
  }
}
