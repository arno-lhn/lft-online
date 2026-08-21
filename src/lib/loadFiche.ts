import type {
  FicheAudio,
  FicheLocale,
  FicheMeta,
  FicheMultiServiceLocale,
  FicheMultiServiceMeta,
  FicheServiceLocale,
  FicheSource,
  Locale,
} from "../types/fiche";

// -----------------------------------------------------------------------------
// Chargement générique du corpus
// -----------------------------------------------------------------------------

const ficheModules = import.meta.glob(
  "../content/fiches/**/*.json",
  {
    eager: true,
    import: "default",
  },
) as Record<string, unknown>;

// -----------------------------------------------------------------------------
// Types de sortie
// -----------------------------------------------------------------------------

export interface LoadedService {
  id: string;
  nom: string;
  source: FicheSource;
  content: FicheServiceLocale;
  audioFallbackFr?: string;
}

export type FicheSeoPaths = Record<Locale, string>;

export interface LoadedSimpleFiche {
  kind: "simple";
  locale: Locale;
  content: FicheLocale;
  source: FicheSource;
  audioFallbackFr?: string;
  seoPaths: FicheSeoPaths;
}

export interface LoadedMultiServiceFiche {
  kind: "multi-service";
  locale: Locale;
  content: FicheMultiServiceLocale;
  serviceQuestion: string;
  serviceDefaut: string;
  services: LoadedService[];
  seoPaths: FicheSeoPaths;
}

export type LoadedFiche =
  | LoadedSimpleFiche
  | LoadedMultiServiceFiche;

export interface StaticFicheEntry {
  id: string;
  slug: string;
  kind: "simple" | "multi-service";
}

// -----------------------------------------------------------------------------
// Helpers internes
// -----------------------------------------------------------------------------

function moduleKey(relativePath: string): string {
  return `../content/fiches/${relativePath}`;
}

function getJson<T>(relativePath: string): T {
  const key = moduleKey(relativePath);
  const value = ficheModules[key];

  if (value === undefined) {
    throw new Error(
      `Fichier de fiche introuvable : ${relativePath}`,
    );
  }

  return value as T;
}

function getMeta(id: string): FicheMeta {
  return getJson<FicheMeta>(
    `${id}/meta.json`,
  );
}

function getSimpleLocale(
  id: string,
  locale: Locale,
): FicheLocale {
  return getJson<FicheLocale>(
    `${id}/${locale}.json`,
  );
}

function getMultiServiceLocale(
  id: string,
  locale: Locale,
): FicheMultiServiceLocale {
  return getJson<FicheMultiServiceLocale>(
    `${id}/${locale}.json`,
  );
}

function getServiceLocale(
  id: string,
  serviceId: string,
  locale: Locale,
): FicheServiceLocale {
  return getJson<FicheServiceLocale>(
    `${id}/services/${serviceId}/${locale}.json`,
  );
}

function getSimpleSource(
  id: string,
): FicheSource {
  return getJson<FicheSource>(
    `${id}/source.json`,
  );
}

function getServiceSource(
  id: string,
  serviceId: string,
): FicheSource {
  return getJson<FicheSource>(
    `${id}/services/${serviceId}/source.json`,
  );
}

function getAudioResume(
  audio: FicheAudio | undefined,
): string | undefined {
  const resume = audio?.resume;

  if (
    typeof resume !== "string" ||
    resume.trim() === ""
  ) {
    return undefined;
  }

  return resume;
}

function getLocalizedSlug(
  id: string,
  locale: Locale,
  multiService: boolean,
): string {
  const content = multiService
    ? getMultiServiceLocale(id, locale)
    : getSimpleLocale(id, locale);

  if (
    typeof content.slug !== "string" ||
    content.slug.trim() === ""
  ) {
    throw new Error(
      `Slug ${locale.toUpperCase()} manquant pour ${id}`,
    );
  }

  return content.slug.trim();
}

function buildLocalizedPath(
  locale: Locale,
  slug: string,
): string {
  switch (locale) {
    case "fr":
      return `/fr/fiche/${slug}`;

    case "en":
      return `/en/sheet/${slug}`;

    case "it":
      return `/it/scheda/${slug}`;
  }
}

function buildSeoPaths(
  id: string,
  multiService: boolean,
): FicheSeoPaths {
  const frSlug = getLocalizedSlug(
    id,
    "fr",
    multiService,
  );

  const enSlug = getLocalizedSlug(
    id,
    "en",
    multiService,
  );

  const itSlug = getLocalizedSlug(
    id,
    "it",
    multiService,
  );

  return {
    fr: buildLocalizedPath("fr", frSlug),
    en: buildLocalizedPath("en", enSlug),
    it: buildLocalizedPath("it", itSlug),
  };
}

function getAllFicheIds(): string[] {
  const ids = new Set<string>();

  for (const key of Object.keys(ficheModules)) {
    const match = key.match(
      /\/(fiche-\d+)\/meta\.json$/,
    );

    if (match) {
      ids.add(match[1]);
    }
  }

  return [...ids].sort();
}

// -----------------------------------------------------------------------------
// Chargement d'une fiche simple
// -----------------------------------------------------------------------------

export function loadSimpleFiche(
  id: string,
  locale: Locale,
): LoadedSimpleFiche {
  const meta = getMeta(id);

  if (meta.multiService !== false) {
    throw new Error(
      `${id} n'est pas une fiche simple.`,
    );
  }

  const content = getSimpleLocale(
    id,
    locale,
  );

  const frContent = getSimpleLocale(
    id,
    "fr",
  );

  return {
    kind: "simple",
    locale,
    content,
    source: getSimpleSource(id),
    audioFallbackFr: getAudioResume(
      frContent.audio,
    ),
    seoPaths: buildSeoPaths(
      id,
      false,
    ),
  };
}

// -----------------------------------------------------------------------------
// Chargement d'une fiche multi-service
// -----------------------------------------------------------------------------

export function loadMultiServiceFiche(
  id: string,
  locale: Locale,
): LoadedMultiServiceFiche {
  const meta = getMeta(id);

  if (meta.multiService !== true) {
    throw new Error(
      `${id} n'est pas une fiche multi-service.`,
    );
  }

  const multiMeta =
    meta as FicheMultiServiceMeta;

  const content =
    getMultiServiceLocale(
      id,
      locale,
    );

  const services: LoadedService[] =
    multiMeta.services.map((serviceId) => {
      const serviceContent =
        getServiceLocale(
          id,
          serviceId,
          locale,
        );

      const serviceFr =
        getServiceLocale(
          id,
          serviceId,
          "fr",
        );

      return {
        id: serviceId,
        nom: serviceContent.nom,
        source: getServiceSource(
          id,
          serviceId,
        ),
        content: serviceContent,
        audioFallbackFr: getAudioResume(
          serviceFr.audio,
        ),
      };
    });

  return {
    kind: "multi-service",
    locale,
    content,
    serviceQuestion:
      content.serviceQuestion,
    serviceDefaut:
      multiMeta.serviceDefaut,
    services,
    seoPaths: buildSeoPaths(
      id,
      true,
    ),
  };
}

// -----------------------------------------------------------------------------
// Chargement automatique selon le type de fiche
// -----------------------------------------------------------------------------

export function loadFiche(
  id: string,
  locale: Locale,
): LoadedFiche {
  const meta = getMeta(id);

  return meta.multiService
    ? loadMultiServiceFiche(id, locale)
    : loadSimpleFiche(id, locale);
}

// -----------------------------------------------------------------------------
// Inventaire utilisé par les futures routes Astro dynamiques
// -----------------------------------------------------------------------------

export function getStaticFicheEntries(
  locale: Locale,
): StaticFicheEntry[] {
  const entries: StaticFicheEntry[] = [];

  for (const id of getAllFicheIds()) {
    const meta = getMeta(id);

    const kind =
      meta.multiService === true
        ? "multi-service"
        : "simple";

    const slug = getLocalizedSlug(
      id,
      locale,
      meta.multiService === true,
    );

    entries.push({
      id,
      slug,
      kind,
    });
  }

  return entries;
}