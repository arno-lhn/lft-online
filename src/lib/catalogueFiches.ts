import type {
  FicheMeta,
  Locale,
} from "../types/fiche";

import {
  getStaticFicheEntries,
  loadFiche,
} from "./loadFiche";

// -----------------------------------------------------------------------------
// Chargement des métadonnées nécessaires au catalogue
// -----------------------------------------------------------------------------

const metaModules = import.meta.glob(
  "../content/fiches/*/meta.json",
  {
    eager: true,
    import: "default",
  },
) as Record<string, FicheMeta>;

// -----------------------------------------------------------------------------
// Types publics
// -----------------------------------------------------------------------------

export interface CatalogueFiche {
  id: string;
  kind: "simple" | "multi-service";
  slug: string;
  path: string;
  titre: string;
  description: string;
  niveau: string;
  sousTheme: string;
}

export interface CatalogueSousTheme {
  id: string;
  count: number;
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function getMeta(id: string): FicheMeta {
  const key = `../content/fiches/${id}/meta.json`;
  const meta = metaModules[key];

  if (!meta) {
    throw new Error(
      `Métadonnées introuvables pour ${id}`,
    );
  }

  return meta;
}

function buildFichePath(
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

// -----------------------------------------------------------------------------
// Catalogue localisé
// -----------------------------------------------------------------------------

export function getCatalogueFiches(
  locale: Locale,
): CatalogueFiche[] {
  return getStaticFicheEntries(locale)
    .map((entry) => {
      const meta = getMeta(entry.id);

      if (!meta.actif) {
        return null;
      }

      const fiche = loadFiche(
        entry.id,
        locale,
      );

      let description: string;

      if (fiche.kind === "simple") {
        description = fiche.content.description;
      } else {
        const defaultService =
          fiche.services.find(
            (service) =>
              service.id === fiche.serviceDefaut,
          ) ?? fiche.services[0];

        description =
          defaultService?.content.description ?? "";
      }

      return {
        id: entry.id,
        kind: entry.kind,
        slug: entry.slug,
        path: buildFichePath(
          locale,
          entry.slug,
        ),
        titre: fiche.content.titre,
        description,
        niveau: meta.niveau,
        sousTheme: meta.sousTheme,
      } satisfies CatalogueFiche;
    })
    .filter(
      (fiche): fiche is CatalogueFiche =>
        fiche !== null,
    );
}

// -----------------------------------------------------------------------------
// Sous-thèmes disponibles
// -----------------------------------------------------------------------------

export function getCatalogueSousThemes(
  locale: Locale,
): CatalogueSousTheme[] {
  const counts = new Map<string, number>();

  for (const fiche of getCatalogueFiches(locale)) {
    const sousTheme = fiche.sousTheme.trim();

    if (!sousTheme) {
      continue;
    }

    counts.set(
      sousTheme,
      (counts.get(sousTheme) ?? 0) + 1,
    );
  }

  return [...counts.entries()]
    .map(([id, count]) => ({
      id,
      count,
    }))
    .sort((a, b) =>
      a.id.localeCompare(b.id),
    );
}

// -----------------------------------------------------------------------------
// Filtrage par sous-thème
// -----------------------------------------------------------------------------

export function getFichesBySousTheme(
  locale: Locale,
  sousTheme: string,
): CatalogueFiche[] {
  return getCatalogueFiches(locale).filter(
    (fiche) =>
      fiche.sousTheme === sousTheme,
  );
}