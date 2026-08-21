import type {
  FicheAudio,
  FicheLocale,
  FicheMultiServiceLocale,
  FicheServiceLocale,
  FicheSource,
  Locale,
} from "../types/fiche";

// -----------------------------------------------------------------------------
// fiche-001 — fiche simple
// -----------------------------------------------------------------------------

import fiche001SourceJson from "../content/fiches/fiche-001/source.json";

import fiche001FrJson from "../content/fiches/fiche-001/fr.json";
import fiche001EnJson from "../content/fiches/fiche-001/en.json";
import fiche001ItJson from "../content/fiches/fiche-001/it.json";

// -----------------------------------------------------------------------------
// fiche-031 — fiche multi-service
// -----------------------------------------------------------------------------

import fiche031MetaJson from "../content/fiches/fiche-031/meta.json";

import fiche031FrJson from "../content/fiches/fiche-031/fr.json";
import fiche031EnJson from "../content/fiches/fiche-031/en.json";
import fiche031ItJson from "../content/fiches/fiche-031/it.json";

// Crédit Mutuel
import creditMutuelSourceJson from "../content/fiches/fiche-031/services/credit-mutuel/source.json";

import creditMutuelFrJson from "../content/fiches/fiche-031/services/credit-mutuel/fr.json";
import creditMutuelEnJson from "../content/fiches/fiche-031/services/credit-mutuel/en.json";
import creditMutuelItJson from "../content/fiches/fiche-031/services/credit-mutuel/it.json";

// Crédit Agricole
import creditAgricoleSourceJson from "../content/fiches/fiche-031/services/credit-agricole/source.json";

import creditAgricoleFrJson from "../content/fiches/fiche-031/services/credit-agricole/fr.json";
import creditAgricoleEnJson from "../content/fiches/fiche-031/services/credit-agricole/en.json";
import creditAgricoleItJson from "../content/fiches/fiche-031/services/credit-agricole/it.json";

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

// -----------------------------------------------------------------------------
// Registres localisés
// -----------------------------------------------------------------------------

const fiche001Locales: Record<Locale, FicheLocale> = {
  fr: fiche001FrJson as FicheLocale,
  en: fiche001EnJson as FicheLocale,
  it: fiche001ItJson as FicheLocale,
};

const fiche031Locales: Record<Locale, FicheMultiServiceLocale> = {
  fr: fiche031FrJson as FicheMultiServiceLocale,
  en: fiche031EnJson as FicheMultiServiceLocale,
  it: fiche031ItJson as FicheMultiServiceLocale,
};

const creditMutuelLocales: Record<Locale, FicheServiceLocale> = {
  fr: creditMutuelFrJson as FicheServiceLocale,
  en: creditMutuelEnJson as FicheServiceLocale,
  it: creditMutuelItJson as FicheServiceLocale,
};

const creditAgricoleLocales: Record<Locale, FicheServiceLocale> = {
  fr: creditAgricoleFrJson as FicheServiceLocale,
  en: creditAgricoleEnJson as FicheServiceLocale,
  it: creditAgricoleItJson as FicheServiceLocale,
};

// -----------------------------------------------------------------------------
// Chemins SEO localisés
// -----------------------------------------------------------------------------

const fiche001SeoPaths: FicheSeoPaths = {
  fr: "/fr/fiche/creer-un-compte-ameli",
  en: "/en/sheet/create-an-ameli-account",
  it: "/it/scheda/creare-un-account-ameli",
};

const fiche031SeoPaths: FicheSeoPaths = {
  fr: "/fr/fiche/installer-l-application-bancaire-de-sa-banque",
  en: "/en/sheet/install-your-bank-app",
  it: "/it/scheda/installare-l-app-bancaria-della-propria-banca",
};

// -----------------------------------------------------------------------------
// Chargement fiche simple
// -----------------------------------------------------------------------------

export function loadSimpleFiche(
  id: "fiche-001",
  locale: Locale,
): LoadedSimpleFiche {
  if (id !== "fiche-001") {
    throw new Error(`Fiche simple non prise en charge : ${id}`);
  }

  const content = fiche001Locales[locale];
  const frContent = fiche001Locales.fr;

  return {
    kind: "simple",
    locale,
    content,
    source: fiche001SourceJson as FicheSource,
    audioFallbackFr: (frContent.audio as FicheAudio).resume,
    seoPaths: fiche001SeoPaths,
  };
}

// -----------------------------------------------------------------------------
// Chargement fiche multi-service
// -----------------------------------------------------------------------------

export function loadMultiServiceFiche(
  id: "fiche-031",
  locale: Locale,
): LoadedMultiServiceFiche {
  if (id !== "fiche-031") {
    throw new Error(`Fiche multi-service non prise en charge : ${id}`);
  }

  const content = fiche031Locales[locale];

  const creditMutuelContent = creditMutuelLocales[locale];
  const creditAgricoleContent = creditAgricoleLocales[locale];

  const creditMutuelFr = creditMutuelLocales.fr;
  const creditAgricoleFr = creditAgricoleLocales.fr;

  return {
    kind: "multi-service",
    locale,
    content,
    serviceQuestion: content.serviceQuestion,
    serviceDefaut: fiche031MetaJson.serviceDefaut,
    seoPaths: fiche031SeoPaths,
    services: [
      {
        id: "credit-mutuel",
        nom: creditMutuelContent.nom,
        source: creditMutuelSourceJson as FicheSource,
        content: creditMutuelContent,
        audioFallbackFr: (creditMutuelFr.audio as FicheAudio).resume,
      },
      {
        id: "credit-agricole",
        nom: creditAgricoleContent.nom,
        source: creditAgricoleSourceJson as FicheSource,
        content: creditAgricoleContent,
        audioFallbackFr: (creditAgricoleFr.audio as FicheAudio).resume,
      },
    ],
  };
}