import type { Locale } from "../types/fiche";

import { getCatalogueFiches } from "./catalogueFiches";
import { loadFiche } from "./loadFiche";

export interface SearchDocument {
  id: string;
  path: string;
  title: string;
  description: string;
  searchIntentions: string[];
  tags: string[];
  serviceSignals: string[];
}

export function getSearchIndex(
  locale: Locale,
): SearchDocument[] {
  return getCatalogueFiches(locale).map((catalogueEntry) => {
    const fiche = loadFiche(catalogueEntry.id, locale);

    if (fiche.kind === "simple") {
      return {
        id: catalogueEntry.id,
        path: catalogueEntry.path,
        title: fiche.content.titre,
        description: fiche.content.description,
        searchIntentions:
          fiche.content.searchIntentions ?? [],
        tags: fiche.content.tags,
        serviceSignals: [],
      };
    }

    const defaultService =
      fiche.services.find(
        (service) => service.id === fiche.serviceDefaut,
      ) ?? fiche.services[0];

    return {
      id: catalogueEntry.id,
      path: catalogueEntry.path,
      title: fiche.content.titre,
      description:
        defaultService?.content.description ?? "",
      searchIntentions:
        fiche.content.searchIntentions ?? [],
      tags: fiche.content.tags,
      serviceSignals: fiche.services.flatMap((service) => [
        service.nom,
        service.content.description,
      ]),
    };
  });
}
