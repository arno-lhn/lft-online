export type Locale = "fr" | "en" | "it";

export interface FicheMeta {
  id: string;
  actif: boolean;
  recommandable: boolean;
  multiService: boolean;

  niveau: string;
  theme: string;
  sousTheme: string;

  intentionPrincipale: string;
  intentionSecondaire: string | null;

  actions: string[];
  blocages: string[];
  devices: string[];
}

export interface FicheSource {
  type: "youtube";
  url: string;
  videoId: string;
  auteur: string;
  auteurUrl: string;
  dureeSecondes: number;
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

export interface FicheMaintenance {
  derniereVerificationSource: string | null;
  statutSource: string | null;
  derniereRevisionContenu: string | null;
  prochaineRevision: string | null;
}