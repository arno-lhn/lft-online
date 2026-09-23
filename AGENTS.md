# AGENTS — LFT Online

## Ordre de lecture

1. Lire `AGENTS.md`.
2. Lire `PASSATION.md` pour comprendre le projet et reprendre le contexte.
3. Lire uniquement la documentation spécialisée pertinente.
4. Consulter `docs/BACKLOG.md` si le chantier concerne un sujet ouvert.
5. Utiliser le protocole approprié :
   - nouveau besoin produit ou technique cohérent : `docs/prompts/START-FEATURE.md` ;
   - dette, maintenance, qualité, documentation, diagnostic ou sujet déjà suivi : `docs/prompts/START-BACKLOG.md` ;
   - implémentation explicitement autorisée après cadrage validé : `docs/prompts/IMPLEMENT-FEATURE.md` ;
   - revue d'un chantier implémenté : `docs/prompts/REVIEW-FEATURE.md`.
   - clôture technique et documentaire : `docs/prompts/CLOSE-WORK.md`.

Si le chantier touche l’UI, l’UX ou l’accessibilité cognitive, lire `docs/UI-CONTRACT.md`.

## Garde-fous

- Pour un nouveau cadrage `START-FEATURE` ou `START-BACKLOG`, partir de `main` avec un working tree et un index propres, synchronisé avec la référence locale `origin/main` ; cette comparaison ne prouve pas la fraîcheur du distant.
- Pour une reprise d’implémentation ou une revue, conserver la branche du chantier et vérifier les modifications attendues selon le protocole spécialisé. Signaler toute divergence ou modification inattendue.
- Ne pas merger, rebaser, stasher ou restaurer automatiquement pour arranger un état Git.
- Une entrée de backlog ne vaut jamais autorisation de modification.
- Après validation humaine du cadrage et autorisation d’exécution, les transitions
  IMPLEMENT → REVIEW → CLOSE-WORK sont automatiques tant qu’aucun arbitrage ou
  jugement humain requis n’apparaît.
- Ne pas mélanger plusieurs sujets indépendants dans un même chantier.
- Ne pas prendre automatiquement une décision produit, métier, UX ou d’architecture structurante.
- En cas d’ambiguïté, rapporter la décision nécessaire et arrêter si elle est bloquante.

## Serveur de développement

Démarrer le serveur Astro en arrière-plan :

```sh
astro dev --background
```

Le gérer avec `astro dev stop`, `astro dev status` et `astro dev logs`.
