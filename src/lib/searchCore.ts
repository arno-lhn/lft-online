import Fuse, { type IFuseOptions } from "fuse.js";

import type { SearchDocument } from "./searchIndex";

export const SEARCH_RESULT_LIMIT = 5;
const SEARCH_MAX_SCORE = 0.36;
const SHORT_QUERY_MAX_SCORE = 0.12;

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`-]/g, " ")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface SearchableDocument extends SearchDocument {
  normalizedTitle: string;
  normalizedDescription: string;
  normalizedIntentions: string[];
  normalizedTags: string[];
  normalizedServiceSignals: string[];
}

const FUSE_OPTIONS: IFuseOptions<SearchableDocument> = {
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  shouldSort: true,
  threshold: 0.36,
  keys: [
    { name: "normalizedTitle", weight: 0.5 },
    { name: "normalizedIntentions", weight: 0.28 },
    { name: "normalizedTags", weight: 0.1 },
    { name: "normalizedServiceSignals", weight: 0.08 },
    { name: "normalizedDescription", weight: 0.04 },
  ],
};

export interface SearchResult {
  document: SearchDocument;
  score: number;
}

export function createSearchCore(documents: SearchDocument[]) {
  const searchableDocuments: SearchableDocument[] = documents.map(
    (document) => ({
      ...document,
      normalizedTitle: normalizeSearchText(document.title),
      normalizedDescription: normalizeSearchText(
        document.description,
      ),
      normalizedIntentions: document.searchIntentions.map(
        normalizeSearchText,
      ),
      normalizedTags: document.tags.map(normalizeSearchText),
      normalizedServiceSignals: document.serviceSignals.map(
        normalizeSearchText,
      ),
    }),
  );

  const fuse = new Fuse(searchableDocuments, FUSE_OPTIONS);

  return {
    search(query: string): SearchResult[] {
      const normalizedQuery = normalizeSearchText(query);

      if (normalizedQuery.length < 2) {
        return [];
      }

      const maxScore = normalizedQuery.length <= 3
        ? SHORT_QUERY_MAX_SCORE
        : SEARCH_MAX_SCORE;

      return fuse
        .search(normalizedQuery, {
          limit: SEARCH_RESULT_LIMIT,
        })
        .filter(({ score }) => (score ?? 1) <= maxScore)
        .map(({ item, score }) => ({
          document: {
            id: item.id,
            path: item.path,
            title: item.title,
            description: item.description,
            searchIntentions: item.searchIntentions,
            tags: item.tags,
            serviceSignals: item.serviceSignals,
          },
          score: score ?? 1,
        }));
    },
  };
}
