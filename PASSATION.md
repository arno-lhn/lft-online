# PASSATION — LFT Online

## 1. Rôle du document

Ce document est le point de reprise stable de **La Formation pour Tous** (`LFT`) et de sa plateforme **LFT Online**. Il permet à une nouvelle session humaine, ChatGPT ou Codex de comprendre le projet sans dépendre d’une conversation antérieure.

Il route vers les sources pertinentes et résume seulement les invariants durables. Il ne remplace ni la documentation spécialisée, ni le backlog, ni le code et les données réels.

## 2. Hiérarchie documentaire

Lire les sources dans cet ordre, puis compléter selon le chantier :

1. `AGENTS.md` — point d’entrée des agents et règles minimales propres à l’environnement ;
2. `PASSATION.md` — compréhension globale et reprise de contexte ;
3. documentation spécialisée — notamment `docs/UI-CONTRACT.md` pour l’UI, l’UX, la cohérence visuelle et l’accessibilité cognitive ;
4. `docs/BACKLOG.md` — source unique des sujets ouverts et dettes suivies ;
5. protocoles opérationnels adaptés au chantier.

Les protocoles `docs/prompts/START-FEATURE.md` et `docs/prompts/START-BACKLOG.md` sont encore en cours de reconstruction. Tant qu’ils n’existent pas, ne pas inventer leur contenu ni considérer leur mention comme une autorisation d’exécution.

Le code, les configurations et les données actuels prévalent sur tout document daté ou contradictoire.

## 3. Architecture actuelle

LFT Online repose actuellement sur :

- Astro en génération statique ;
- TypeScript strict ;
- routing fichier Astro ;
- CSS natif, avec styles globaux, tokens et styles de composants ;
- français, anglais et italien ;
- JavaScript natif ciblé pour les comportements interactifs nécessaires ;
- aucun framework d’interface additionnel ;
- génération de PDF côté navigateur avec `jspdf` ;
- aucun backend applicatif intégré à ce dépôt.

Le formulaire de contact appelle un endpoint externe et configurable. Le blog est un projet séparé : ce dépôt peut porter des liens ou des contrats d’intégration, mais il n’en gère pas le moteur de contenu.

## 4. Routes et fiches pédagogiques

Les pages suivent le routing fichier Astro et sont produites comme pages HTML statiques. Les fiches pédagogiques utilisent trois familles de routes localisées :

- `/fr/fiche/[slug]` ;
- `/en/sheet/[slug]` ;
- `/it/scheda/[slug]`.

Les slugs sont localisés et les pages sont générées au build par `getStaticPaths()`. Les données métier résident sous `src/content/fiches/` et sont chargées par les mécanismes actuels de `src/lib/loadFiche.ts`. Les fiches simples et multi-services doivent rester conformes au modèle courant.

Les pages d’exploration légitimes sont `/fr/explorer`, `/en/explore` et `/it/esplora`. L’ancienne route `/annuaire` n’est pas un contrat à conserver ; son retrait ou sa redirection est suivi dans le backlog.

## 5. Données pédagogiques

Les décisions suivantes sont acquises :

- `descriptionMediation` est conservé ;
- `recommandable` doit converger vers un booléen strict `true` ou `false` ;
- `recommandable` indique si une fiche peut être candidate à de futures recommandations contextuelles, sans conditionner sa publication.

Le contrat entre types, JSON, audit, validateur et documentation comporte encore des incohérences. Leur alignement est un chantier du backlog ; ne pas les résoudre silencieusement ni inventer une logique de recommandation.

## 6. Internationalisation et médias

Les langues prises en charge sont le français, l’anglais et l’italien. Les textes communs se trouvent dans les catalogues i18n et les contenus pédagogiques dans les données localisées des fiches.

Toute évolution éditoriale doit traiter les trois langues lorsque son périmètre le requiert. La finalisation des contenus et l’industrialisation des médias audio restent suivies dans `docs/BACKLOG.md`. Aucune nouvelle langue n’est actuellement décidée.

## 7. SEO, routing et hébergement

Le site produit de vraies pages HTML statiques. Le layout de base gère les URL canonical, les variantes `hreflang` et `x-default`. Une page 404 statique existe et `public/.htaccess` porte des contrats Apache de redirection, résolution des routes statiques et gestion de la 404.

Le sitemap Astro est actuellement absent. Sa définition, sa génération et son articulation éventuelle avec le blog séparé constituent un sujet ouvert du backlog.

L’hébergement actuel repose sur Apache/LWS. La procédure complète de déploiement n’est pas encore une source normative : sa formalisation et la vérification des intégrations externes sont suivies dans le backlog.

## 8. UI et accessibilité

`docs/UI-CONTRACT.md` est la source normative spécialisée pour l’UI, l’UX, la cohérence visuelle, l’accessibilité cognitive et leurs validations. Toute évolution concernée doit le lire et le respecter sans recopier ses règles ici.

Les validations humaines d’accessibilité et d’usage restent un chantier ouvert dans `docs/BACKLOG.md`.

## 9. Documents à requalifier

- `README.md` provient encore largement du starter Astro. Il ne prévaut ni sur le code ni sur ce document ; sa reconstruction est suivie dans le chantier de gouvernance documentaire.
- `docs/migration-astro-etat-2026-08-22.md` est un état historique et daté. Certaines informations sont dépassées ou contradictoires ; il ne constitue pas une norme permanente.
- `CLAUDE.md` duplique actuellement `AGENTS.md`. Son statut doit être simplifié dans un chantier ultérieur afin d’éviter une divergence.

## 10. Principes Git

- Repartir d’un `main` propre et synchronisé avec `origin/main`.
- Consacrer une branche à un chantier cohérent lorsqu’une branche dédiée est nécessaire.
- Ne pas mélanger des sujets indépendants.
- Signaler toute divergence ou tout working tree inattendu au lieu de merger, rebaser, stasher ou restaurer automatiquement pour les faire disparaître.
- Obtenir une validation humaine avant les opérations sensibles.
- Traiter commit et push comme deux décisions distinctes.
- Ne jamais considérer un commit local comme fusionné, poussé ou déployé.

Aucun préfixe de branche n’est actuellement une convention documentaire normative du projet.

## 11. Responsabilités

### Humain

L’humain décide des objectifs, priorités, choix produit, arbitrages métier, périmètres sensibles, lancement des chantiers et validation finale.

### ChatGPT

ChatGPT analyse, structure les décisions, confronte les rapports, aide au cadrage et à l’arbitrage, puis formule les missions Codex.

### Codex

Codex inspecte le dépôt réel, vérifie Git, confronte documentation et code, exécute uniquement les changements autorisés, teste et produit des rapports factuels. Il ne résout pas seul une ambiguïté produit ou stratégique.

## 12. Cycle général d’un chantier

Le cycle durable est : comprendre le besoin, lire la gouvernance et les sources spécialisées, vérifier Git, analyser le périmètre, identifier les décisions manquantes, cadrer, obtenir la validation humaine, développer dans le périmètre autorisé, valider, documenter si nécessaire, puis committer. Fusion, push et déploiement restent des étapes distinctes soumises à la décision et à la procédure appropriées.

Une future feature significative devra utiliser `docs/prompts/START-FEATURE.md` lorsque ce protocole existera. Il cadrera le besoin et Git, identifiera une branche adaptée et s’arrêtera avant développement tant que le cadrage n’est pas validé.

Un sujet ouvert doit être lu dans `docs/BACKLOG.md` puis cadré avec `docs/prompts/START-BACKLOG.md` lorsque ce protocole existera. Une entrée backlog n’autorise jamais son exécution, un sujet différé n’est jamais repris automatiquement et un diagnostic n’autorise pas sa correction.

## 13. Validations de référence

Les validations actuellement disponibles comprennent :

- `npm run build` pour le build statique Astro ;
- `node scripts/check-data/check-fiche.mjs <fiche-id>` pour le contrôle ciblé d’une fiche.

Le contrat du validateur de fiches présente actuellement des incohérences suivies dans le backlog. Il n’existe pas encore de suite générale de tests automatisés ni de commande `npm test`. Le socle minimal utile doit être cadré avant tout choix d’outil.

## 14. Reprendre une session

Après une interruption :

1. lire `AGENTS.md` ;
2. lire `PASSATION.md` ;
3. lire la documentation spécialisée pertinente ;
4. consulter `docs/BACKLOG.md` si le travail concerne un sujet ouvert ;
5. vérifier la racine du dépôt, la branche, les révisions et le working tree ;
6. identifier précisément le chantier et les décisions encore nécessaires avant toute modification.

Lorsque les protocoles seront disponibles : nouvelle feature vers `START-FEATURE.md`, travail de fond ou backlog vers `START-BACKLOG.md`.

## 15. Mise à jour de ce document

Modifier `PASSATION.md` uniquement lorsqu’un invariant durable ou une règle de gouvernance importante change. Ne pas le mettre à jour après chaque commit ou petite évolution, ne pas y enregistrer l’historique et ne pas y recopier le backlog.
