import fr from "../i18n/locales/fr/common.json";
import en from "../i18n/locales/en/common.json";
import it from "../i18n/locales/it/common.json";

import type { Locale } from "../types/fiche";

const common = {
  fr,
  en,
  it,
} as const;

export function getCommon(locale: Locale) {
  return common[locale];
}

export function getSousThemeLabel(
  locale: Locale,
  sousTheme: string,
): string {
  const translations = common[locale].taxonomy.sousThemes as Record<
    string,
    string
  >;

  return translations[sousTheme] ?? sousTheme;
}

export function getExploreThemesTexts(
  locale: Locale,
) {
  return common[locale].exploreThemes;
}

export function getResultsTexts(
  locale: Locale,
) {
  return common[locale].results;
}