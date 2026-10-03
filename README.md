# LFT Online

LFT Online est la plateforme pédagogique de **La Formation pour tous** (`LFT`). Elle facilite l’accès à des ressources et à des fiches pédagogiques numériques, dans une interface simple, accessible et multilingue.

Ce dépôt contient la plateforme Astro et son blog natif Markdown multilingue. Le corpus, les règles éditoriales et les contrôles du blog sont décrits dans [docs/BLOG.md](docs/BLOG.md).

## Principes structurants

- simplicité d’usage et accessibilité ;
- pages statiques rapides et sobres ;
- contenus disponibles en français, anglais et italien ;
- données pédagogiques structurées ;
- JavaScript limité aux interactions nécessaires ;
- architecture maintenue simple tant qu’une complexité supplémentaire n’est pas justifiée.

## Stack technique

- Astro en génération statique ;
- TypeScript strict ;
- CSS natif ;
- JavaScript natif ciblé ;
- JSON pour les données pédagogiques ;
- `jspdf` pour la génération de PDF côté navigateur ;
- Apache/LWS pour l’hébergement actuel.

Aucun backend applicatif n’est intégré à ce dépôt.

## Prérequis et commandes

Le projet requiert Node.js 22.12 ou une version ultérieure.

```bash
npm install
npm run dev
npm run build
npm run check
```

- `npm run dev` démarre le serveur local de développement ;
- `npm run build` génère le site statique dans `dist/` ;
- `npm run preview` permet de prévisualiser localement le build ;
- `npm run check` est le contrôle global de référence avant revue pour les changements concernés.

## Documentation et gouvernance

Porte d’entrée humaine : ce `README.md`. Les agents commencent par `AGENTS.md`, puis `PASSATION.md` et la documentation spécialisée pertinente. Le parcours documentaire est le suivant :

1. `README.md` — présentation générale du projet ;
2. `AGENTS.md` — point d’entrée des agents et règles minimales ;
3. `PASSATION.md` — architecture, gouvernance et reprise de contexte ;
4. documentation spécialisée — notamment `docs/UI-CONTRACT.md` pour l’UI, l’UX et l’accessibilité cognitive ;
5. `docs/BACKLOG.md` — uniquement pour les sujets ouverts, dettes et travaux suivis ;
6. protocole de démarrage approprié :
   - nouveau besoin produit ou technique cohérent : `docs/prompts/START-FEATURE.md` ;
   - dette, maintenance, diagnostic, qualité, documentation ou sujet déjà suivi : `docs/prompts/START-BACKLOG.md` ;
7. après validation humaine du cadrage : `docs/prompts/IMPLEMENT-FEATURE.md` ;
8. après implémentation : `docs/prompts/REVIEW-FEATURE.md`.

`CLAUDE.md` est un routeur minimal vers cette gouvernance principale.

## Démarrer un chantier

- pour un nouveau cadrage `START-FEATURE` ou `START-BACKLOG`, partir de `main`, avec working tree et index propres, synchronisé avec la référence locale `origin/main` (sans présumer de sa fraîcheur distante) ;
- pour une reprise d’implémentation ou une revue, conserver la branche du chantier et vérifier les modifications attendues selon le protocole spécialisé ;
- lire la gouvernance avant toute modification significative ;
- conserver un seul sujet cohérent par chantier et par branche lorsque celle-ci est nécessaire ;
- ne pas mélanger plusieurs sujets indépendants ;
- faire valider les étapes sensibles, notamment commit et push.

Consulter `PASSATION.md` et le protocole adapté pour les règles détaillées.
