# START-FEATURE — Protocole de démarrage d’une feature LFT Online

## Utilisation

Ce protocole sert exclusivement à vérifier, analyser et cadrer une nouvelle feature significative. Il peut préparer une branche dédiée lorsque toutes les conditions sont remplies, puis il s’arrête avant tout développement.

Il ne remplace ni `AGENTS.md`, ni `PASSATION.md`, ni les sources spécialisées. Distinguer l’état implémenté et le contrat normatif attendu selon `PASSATION.md` ; signaler leurs écarts sans alignement automatique. Après validation humaine du cadrage et autorisation d’exécution, le cycle se poursuit avec IMPLEMENT, REVIEW puis CLOSE-WORK sans confirmation procédurale intermédiaire.

## Nouvelle feature

Compléter les éléments disponibles sans inventer ceux qui manquent :

- **Nom provisoire :**
- **Besoin ou problème à résoudre :**
- **Utilisateurs concernés :**
- **Résultat attendu :**
- **Contraintes déjà connues :**
- **Hors périmètre connu :**
- **Références éventuelles :**

Tous les champs ne sont pas obligatoires. Une information absente peut toutefois rendre le cadrage insuffisant.

## 1. Déterminer si le protocole est approprié

Utiliser `START-FEATURE` pour un nouveau besoin fonctionnel ou technique formant un chantier cohérent : nouvelle fonctionnalité, page, parcours, service, composant structurant, évolution importante du modèle ou nouvelle intégration produit.

Une feature part d’un nouveau besoin. Utiliser `START-BACKLOG` pour une dette, une maintenance, un diagnostic, un audit, un travail de qualité, de sécurité, de documentation ou de nettoyage borné, déjà suivi ou explicitement demandé par l’humain sans inscription préalable dans `docs/BACKLOG.md`.

Si un sujet du backlog devient une évolution produit importante, ne pas le requalifier seul. Signaler la requalification nécessaire et attendre la décision humaine avant d’utiliser ce protocole.

## 2. Lire les sources nécessaires

Avant toute analyse ou mutation Git :

1. lire intégralement `AGENTS.md` ;
2. lire intégralement `PASSATION.md` ;
3. identifier et lire uniquement la documentation spécialisée pertinente ;
4. lire `docs/BACKLOG.md` si la demande touche un sujet déjà suivi ;
5. confronter les informations reçues au code, aux configurations et aux données réels.

Une entrée du backlog ne vaut jamais autorisation de développement. Ne modifier ni le backlog ni `PASSATION.md` pendant ce protocole.

## 3. Vérifier Git

Relever de façon actualisée :

- la racine du dépôt ;
- la branche courante ;
- le HEAD ;
- la référence locale `origin/main` ;
- `git status --short` ;
- l’état du working tree et de l’index ;
- la relation entre `main` et `origin/main`.

Le départ attendu est `main`, propre et synchronisé avec la référence locale `origin/main`.

Si la branche est inattendue, si des fichiers sont modifiés ou indexés, si un conflit existe, si `main` diverge, ou si des commits locaux ne sont pas présents dans `origin/main`, arrêter. Ne pas fetch, pull, merger, rebaser, stasher, restaurer, supprimer ou pousser pour arranger la situation.

La référence locale `origin/main` n’est pas une preuve que le serveur distant a été interrogé récemment. Actualiser le remote uniquement si la mission autorise explicitement un `fetch`. Le rapport doit distinguer la comparaison locale d’une vérification distante réellement effectuée.

## 4. Reformuler le besoin

Établir factuellement :

- le besoin et le problème à résoudre ;
- le résultat observable attendu ;
- les utilisateurs concernés ;
- les contraintes confirmées ;
- les hypothèses utilisées ;
- les ambiguïtés restantes.

Ne pas transformer une idée vague en décision produit. Ne pas déduire une priorité, un comportement utilisateur ou une solution structurante non validés.

## 5. Analyser les impacts pertinents

Examiner uniquement les zones réellement concernées.

### Routes et pages

- création ou modification de routes ;
- pages et layouts concernés ;
- `getStaticPaths()` et génération statique ;
- 404 et redirections.

### Données pédagogiques

- JSON, types, loaders et validations ;
- contenus pédagogiques ;
- fiches simples ou multi-services ;
- contrats de données existants.

### Internationalisation

- français, anglais et italien ;
- slugs et routes localisés ;
- catalogues communs et contenus pédagogiques localisés.

### SEO

- title et métadonnées ;
- canonical, `hreflang` et `x-default` ;
- sitemap généré par `@astrojs/sitemap`, configuré dans `astro.config.mjs` et vérifié par `npm run check:dist`.

### UI et accessibilité

- règles pertinentes de `docs/UI-CONTRACT.md` ;
- composants, clavier, focus, responsive et accessibilité cognitive ;
- cohérence et traduction des textes visibles.

### Interactivité

- JavaScript natif existant ;
- formulaires, médias, audio et PDF ;
- états, erreurs et comportements côté navigateur.

### Dépendances et architecture

- nécessité réelle d’une nouvelle dépendance ;
- solutions déjà disponibles dans Astro ou le dépôt ;
- effets sur performance, maintenance et architecture.

Le projet n’utilise actuellement aucun framework UI additionnel. Ne jamais en ajouter un ni installer une dépendance pendant le cadrage. Si le besoin paraît le justifier, exposer les alternatives et demander une validation humaine.

### Intégrations externes

- endpoint contact ;
- blog séparé ;
- service média ou autre service externe réellement concerné ;
- contraintes d’hébergement et de déploiement.

Ne pas inventer d’impact dans une zone sans rapport avec la demande.

## 6. Définir le chantier

Produire :

- le périmètre **IN** ;
- le périmètre **OUT** ;
- les dépendances ;
- les risques ;
- les décisions humaines nécessaires.

Réduire un périmètre trop large ou signaler qu’il doit être scindé. Une branche correspond à un seul chantier cohérent.

Identifier explicitement les décisions relevant de l’humain : produit, UX, contenu, priorité, architecture structurante, dépendance, donnée métier, intégration externe, suppression ou modification de contrat.

Codex ne pose pas directement de questions produit à l’utilisateur pendant ce protocole. Il liste les décisions manquantes, explique leur effet bloquant et peut présenter des options factuelles dans son rapport. ChatGPT et l’humain arbitrent ensuite.

## 7. Définir les critères de validation

Décrire des critères observables adaptés au chantier, par exemple :

- comportements attendus ;
- routes et redirections ;
- données et contenus ;
- couverture FR/EN/IT ;
- accessibilité et responsive ;
- SEO ;
- build ;
- absence de régression ;
- contrat d’intégration externe.

Éviter les critères non vérifiables comme « ça fonctionne ». Identifier les validations futures pertinentes parmi `npm run build`, les validateurs de données existants, les contrôles manuels, multilingues, UI, accessibilité, SEO et routing.

Pour toute feature significative, établir avant développement une matrice de preuve proportionnée au risque :

| Comportement attendu | Scénario / état d’entrée | Résultat attendu | Preuve prévue | Nature de la preuve |
|---|---|---|---|---|
| Résultat observable | Cas représentatif ou limite | État ou sortie vérifiable | Test, commande ou observation | Automatisée, semi-automatisée ou humaine |

Chaque comportement principal doit avoir une preuve prévue ou une justification explicite si sa vérification automatisée n’est pas raisonnable. Privilégier l’automatisation pour les résultats déterministes ; réserver la validation humaine aux jugements d’usage, visuels, éditoriaux, pédagogiques ou d’accessibilité qui ne se réduisent pas honnêtement à un test automatique.

Une feature significative n’est pas suffisamment cadrée si ses comportements principaux sont définis mais que leur vérification ne l’est pas.

Ne pas exécuter une campagne complète de tests pendant `START-FEATURE` si elle n’est pas nécessaire au cadrage.

## 8. Évaluer le niveau de cadrage

### Cadrage insuffisant

Classer le cadrage insuffisant si une décision importante manque, notamment lorsque l’objectif ou le comportement est ambigu, le périmètre trop large, le contrat de données inconnu, une dépendance externe indéfinie, une compatibilité non arbitrée ou une architecture structurante encore à choisir.

Dans ce cas :

1. lister les décisions manquantes ;
2. expliquer pourquoi elles bloquent ;
3. présenter les options factuelles objectivement identifiables ;
4. ne créer aucune branche ;
5. ne modifier aucun fichier ;
6. produire le rapport et s’arrêter.

### Cadrage suffisant

Classer le cadrage suffisant uniquement si le besoin est compréhensible, le périmètre borné, les décisions structurantes prises, les impacts identifiés, les critères vérifiables et Git conforme.

Passer alors seulement à la préparation de la branche.

## 9. Proposer et créer la branche

Proposer un nom court, descriptif et lisible. Expliquer brièvement sa logique. Ne présenter aucun préfixe comme convention globale tant qu’aucune convention projet n’est normative.

Avant création, vérifier si la branche existe déjà lorsque cela est nécessaire.

Si le cadrage est suffisant et Git conforme, créer une seule branche dédiée depuis le `main` synchronisé. La création de cette branche est autorisée par le présent protocole et constitue sa dernière mutation permise.

Après création, vérifier :

- la branche courante ;
- son HEAD et son point de départ ;
- sa relation avec `main` ;
- le working tree et l’index, qui doivent rester propres.

Si la branche ne peut pas être créée pour une raison explicite, conserver le cadrage validé, rapporter la cause et s’arrêter.

## 10. Arrêt obligatoire avant développement

Après le cadrage et la création éventuelle de la branche, ne jamais :

- coder ou créer des composants ;
- modifier routes, données, styles ou documentation applicative ;
- installer ou mettre à jour une dépendance ;
- lancer une migration ;
- traiter un sujet adjacent ou nettoyer opportunément le code ;
- résoudre une dette non liée ;
- créer une seconde branche ;
- committer la feature ;
- fusionner, rebaser, pousser, déployer ou supprimer une branche ;
- reprendre automatiquement un ancien prototype.

Le développement commence dans une mission ultérieure, après validation humaine du rapport.

Pour une feature significative, recommander une conversation ChatGPT dédiée et une session Codex dédiée. Conserver la même branche pendant le chantier ; ne pas recréer une branche ou une session à chaque commit.

## 11. Rapport obligatoire

Produire un rapport couvrant exactement :

A. dépôt

B. branche initiale

C. HEAD et référence locale `origin/main`

D. état Git et statut de la vérification distante

E. documents lus

F. demande initiale

G. reformulation du besoin

H. utilisateurs et cible

I. périmètre IN

J. périmètre OUT

K. impacts routes et pages

L. impacts données

M. impacts i18n

N. impacts SEO

O. impacts UI et accessibilité

P. impacts interactivité et dépendances

Q. intégrations externes

R. risques

S. décisions humaines manquantes

T. critères et validations prévus

U. matrice de preuve et répartition automatisée / humaine

V. niveau de cadrage

W. branche proposée

X. branche créée ou non

Y. état Git final

Z. confirmation qu’aucun développement n’a été effectué

## 12. Verdict obligatoire

Terminer par un seul verdict, puis s’arrêter :

- cadrage incomplet : **START FEATURE : CADRAGE INSUFFISANT**
- cadrage suffisant mais branche non créée pour une raison explicitée : **START FEATURE : CADRAGE VALIDÉ — BRANCHE NON CRÉÉE**
- cadrage suffisant et branche créée : **START FEATURE : CADRAGE VALIDÉ — BRANCHE PRÊTE**
