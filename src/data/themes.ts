export interface Theme {
  id: string;
  title: string;
  count: string;
  href: string;
}

export const themes: Theme[] = [
  {
    id: "sante",
    title: "Santé et documents",
    count: "6 fiches disponibles",
    href: "#",
  },
  {
    id: "demarches",
    title: "Démarches administratives",
    count: "6 fiches disponibles",
    href: "#",
  },
  {
    id: "smartphone",
    title: "Smartphone (prise en main)",
    count: "5 fiches disponibles",
    href: "#",
  },
  {
    id: "securite",
    title: "Sécurité en ligne",
    count: "4 fiches disponibles",
    href: "#",
  },
  {
    id: "ordinateur",
    title: "Ordinateur (prise en main)",
    count: "4 fiches disponibles",
    href: "#",
  },
  {
    id: "email",
    title: "Email et messagerie",
    count: "3 fiches disponibles",
    href: "#",
  },
  {
    id: "quotidien",
    title: "Vie quotidienne",
    count: "2 fiches disponibles",
    href: "#",
  },
  {
    id: "banque",
    title: "Banque en ligne",
    count: "1 fiche disponible",
    href: "#",
  },
  {
    id: "voyage",
    title: "Se déplacer et voyager",
    count: "1 fiche disponible",
    href: "#",
  },
];