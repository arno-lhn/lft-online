export type Locale = "fr" | "en" | "it";

export interface FicheMetaBase {
  id: string;
  actif: boolean;
  recommandable: boolean;

  niveau: string;
  theme: string;
  sousTheme: string;

  intentionPrincipale: string;
  intentionSecondaire: string | null;

  actions: string[];
  blocages: string[];
  devices: string[];
}

export interface FicheSimpleMeta extends FicheMetaBase {
  multiService: false;
}

export interface FicheMultiServiceMeta extends FicheMetaBase {
  multiService: true;
  serviceDefaut: string;
  services: string[];
}

export type FicheMeta = FicheSimpleMeta | FicheMultiServiceMeta;

export interface FicheSource {
  type: "youtube";
  url: string;
  videoId: string;
  auteur: string;
  auteurUrl: string;
  dureeSecondes?: number;
}

export interface FicheSynthetique {
  essentiel: string[];
  aPrevoir: string[];
  pointsVigilance: string[];
  comprendre: string[];
}

export interface FicheAudio {
  resume?: string;
}

export interface FicheLocale {
  slug: string;
  titre: string;
  description: string;
  descriptionMediation: string;

  tags: string[];

  ficheSynthetique: FicheSynthetique;

  audio: FicheAudio;
}

export interface FicheMultiServiceLocale {
  slug: string;
  titre: string;
  serviceQuestion: string;
  tags: string[];
}

export interface FicheServiceLocale {
  nom: string;
  description: string;
  descriptionMediation: string;
  ficheSynthetique: FicheSynthetique;
  audio: FicheAudio;
}

export interface FicheService {
  source: FicheSource;
  content: Record<Locale, FicheServiceLocale>;
}

export interface FicheMaintenance {
  derniereVerificationSource: string | null;
  statutSource: string | null;
  derniereRevisionContenu: string | null;
  prochaineRevision: string | null;
}
