import Fuse, { type IFuseOptions } from "fuse.js";

import type { Locale } from "../types/fiche";
import type { SearchDocument } from "./searchIndex";

export const SEARCH_RESULT_LIMIT = 5;
const SEARCH_MAX_SCORE = 0.36;
const SHORT_QUERY_MAX_SCORE = 0.12;
const TOKEN_MAX_SCORE = 0.12;

const QUERY_STOP_WORDS: Record<Locale, ReadonlySet<string>> = {
  fr: new Set(["le", "la", "les", "un", "une", "du", "de", "des", "au", "aux", "mon", "ma", "mes"]),
  en: new Set(["the", "a", "an", "my"]),
  it: new Set(["il", "lo", "la", "i", "gli", "le", "un", "uno", "una", "del", "dello", "della", "dei", "degli", "delle", "mio", "mia", "miei", "mie"]),
};

const GENERIC_QUERY_WORDS: Record<Locale, ReadonlySet<string>> = {
  fr: new Set(["site", "compte", "connexion", "application", "appli", "installer", "prendre", "rendez", "vous"]),
  en: new Set(["site", "account", "login", "application", "app", "install", "book", "appointment"]),
  it: new Set(["sito", "account", "accesso", "applicazione", "app", "installare", "prenotare", "appuntamento"]),
};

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
  normalizedCompactSignals: string[];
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

const COMPACT_FUSE_OPTIONS: IFuseOptions<SearchableDocument> = {
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  shouldSort: true,
  threshold: 0.36,
  keys: ["normalizedCompactSignals"],
};

export interface SearchResult {
  document: SearchDocument;
  score: number;
}

function withoutStopWords(query: string, locale: Locale): string {
  return query
    .split(" ")
    .filter((word) => !QUERY_STOP_WORDS[locale].has(word))
    .join(" ");
}

function compact(value: string): string {
  return value.replace(/\s/g, "");
}

function toSearchResult(item: SearchableDocument, score = 1): SearchResult {
  return {
    document: {
      id: item.id,
      path: item.path,
      title: item.title,
      description: item.description,
      searchIntentions: item.searchIntentions,
      tags: item.tags,
      serviceSignals: item.serviceSignals,
    },
    score,
  };
}

export function createSearchCore(documents: SearchDocument[], locale: Locale = "fr") {
  const searchableDocuments: SearchableDocument[] = documents.map(
    (document) => {
      const normalizedSignals = [
        document.title,
        ...document.searchIntentions,
        ...document.tags,
        ...document.serviceSignals,
      ].map(normalizeSearchText);

      return {
        ...document,
        normalizedTitle: normalizedSignals[0] ?? "",
        normalizedDescription: normalizeSearchText(document.description),
        normalizedIntentions: document.searchIntentions.map(normalizeSearchText),
        normalizedTags: document.tags.map(normalizeSearchText),
        normalizedServiceSignals: document.serviceSignals.map(normalizeSearchText),
        normalizedCompactSignals: normalizedSignals.map(compact),
      };
    },
  );

  const fuse = new Fuse(searchableDocuments, FUSE_OPTIONS);
  const compactFuse = new Fuse(searchableDocuments, COMPACT_FUSE_OPTIONS);

  return {
    search(query: string): SearchResult[] {
      const originalNormalizedQuery = normalizeSearchText(query);
      const normalizedQuery = withoutStopWords(originalNormalizedQuery, locale);

      if (normalizedQuery.length < 2) {
        return [];
      }

      const candidates = new Map<string, SearchResult>();
      const addResults = (
        searchEngine: Fuse<SearchableDocument>,
        searchQuery: string,
        maxScore: number,
      ) => {
        for (const { item, score = 1 } of searchEngine.search(searchQuery)) {
          if (score > maxScore) {
            continue;
          }

          const current = candidates.get(item.id);
          if (!current || score < current.score) {
            candidates.set(item.id, toSearchResult(item, score));
          }
        }
      };

      addResults(
        fuse,
        normalizedQuery,
        normalizedQuery.length <= 3 ? SHORT_QUERY_MAX_SCORE : SEARCH_MAX_SCORE,
      );

      const words = normalizedQuery.split(" ");
      const discriminantWords = words.filter(
        (word) => word.length >= 3 && !GENERIC_QUERY_WORDS[locale].has(word),
      );
      const compactQuery = compact(originalNormalizedQuery);

      if (words.length > 1 && compactQuery.length >= 6) {
        addResults(compactFuse, compactQuery, TOKEN_MAX_SCORE);
      }

      if (words.length > 1) {
        for (const word of discriminantWords) {
          addResults(fuse, word, TOKEN_MAX_SCORE);
        }
      }

      return [...candidates.values()]
        .sort((left, right) => left.score - right.score)
        .slice(0, SEARCH_RESULT_LIMIT);
    },
  };
}
