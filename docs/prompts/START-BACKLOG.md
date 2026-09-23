# START-BACKLOG — Protocole de démarrage d’un sujet backlog LFT Online

## Utilisation

Ce protocole sert à vérifier, qualifier et cadrer un travail de fond déjà suivi dans `docs/BACKLOG.md` ou explicitement demandé par l’humain. Une inscription préalable au backlog n’est pas obligatoire dans ce second cas. Il permet aussi d’exécuter un diagnostic ou audit strictement read-only explicitement autorisé, sans branche ni mutation de fichiers. Il peut préparer une branche dédiée pour une correction autorisée, mais s’arrête avant cette correction.

Il ne remplace ni `AGENTS.md`, ni `PASSATION.md`, ni le backlog, ni les sources spécialisées. Distinguer l’état implémenté et le contrat normatif attendu selon `PASSATION.md` ; signaler leurs écarts sans alignement automatique. Après validation humaine du cadrage et autorisation d’exécution, le cycle se poursuit avec IMPLEMENT, REVIEW puis CLOSE-WORK sans nouvelle autorisation procédurale.

## Sujet backlog

Compléter les éléments disponibles sans inventer ceux qui manquent :

- **Sujet demandé :**
- **Objectif de la session :**
- **Type de travail attendu, si connu :**
- **Contraintes :**
- **Autorisations particulières :**
- **Références éventuelles :**

Tous les champs ne sont pas obligatoires. Le sujet doit néanmoins être identifiable et son choix doit être humainement autorisé.

## 1. Déterminer si le protocole est approprié

Utiliser `START-BACKLOG` pour un travail déjà suivi ou explicitement demandé par l’humain : dette technique, maintenance, sécurité, qualité, documentation, diagnostic, audit, nettoyage borné, architecture, incohérence de données, intégration à vérifier, validation humaine ou chantier éditorial décidé.

Une entrée backlog ne vaut jamais autorisation automatique d’exécution.

Utiliser `START-FEATURE` pour un nouveau besoin fonctionnel ou technique constituant une évolution produit cohérente. Si l’analyse montre qu’un sujet backlog est devenu une véritable feature, ne pas poursuivre ni le requalifier seul : produire un rapport, demander une décision humaine et arrêter.

## 2. Limiter la session à un seul sujet

Ce protocole n’est pas une revue globale du backlog. Il porte sur :

- un sujet explicitement choisi par l’humain ; ou
- un seul lot cohérent sélectionné selon un critère humain explicite.

Codex ne choisit pas seul le prochain ticket. Si l’humain autorise une sélection selon un critère, choisir un seul sujet, justifier ce choix et ne rien exécuter avant validation humaine.

Ne jamais parcourir plusieurs tickets pour les traiter, vider progressivement le backlog, regrouper des sujets indépendants ou créer plusieurs branches.

## 3. Lire les sources nécessaires

Avant toute analyse ou mutation Git :

1. lire intégralement `AGENTS.md` ;
2. lire intégralement `PASSATION.md` ;
3. lire intégralement `docs/BACKLOG.md` ;
4. identifier et lire uniquement la documentation spécialisée pertinente ;
5. consulter `docs/prompts/START-FEATURE.md` seulement si la frontière backlog/feature doit être vérifiée ;
6. confronter le sujet au code, aux configurations et aux données réels lorsque nécessaire.

`docs/BACKLOG.md` reste la source des sujets ouverts. Ne pas le recopier, maintenir un second état, modifier un statut ou créer un historique pendant ce protocole.

## 4. Vérifier Git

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

La référence locale `origin/main` n’est pas une preuve que le serveur distant a été interrogé récemment. Actualiser le remote uniquement si la mission autorise explicitement un `fetch`, et préciser dans le rapport si la comparaison est locale ou réellement actualisée.

## 5. Vérifier factuellement le sujet

Avant d’accepter la dette ou le chantier comme réel, établir :

- s’il existe encore et où il se manifeste ;
- s’il a déjà été corrigé ou partiellement résolu ;
- s’il a été requalifié ;
- s’il dépend encore de l’architecture actuelle ;
- si le backlog et la documentation concordent avec le dépôt.

Classer son état factuel parmi : actif, partiellement résolu, obsolète, déjà résolu, mal formulé, devenu feature ou dépendant d’une décision humaine.

Si le sujet est résolu ou obsolète, ne pas le retirer, le reclasser ni modifier sa documentation. Rapporter le constat, proposer éventuellement une requalification humaine et s’arrêter.

## 6. Classifier le travail

Choisir une catégorie principale et, seulement si utile, une catégorie secondaire :

- dette technique ;
- maintenance ;
- sécurité ;
- qualité ;
- architecture ;
- documentation ;
- diagnostic ;
- données ;
- intégration ;
- dépendance humaine ;
- éditorial ;
- chantier différé.

Un sujet différé, suspendu ou dépendant d’un événement futur ne peut être réactivé sans décision humaine explicite. Sa seule présence dans le backlog ne suffit pas.

## 7. Séparer diagnostic et correction

Un diagnostic n’autorise jamais automatiquement sa correction.

Si le sujet exige d’abord une investigation, cadrer le diagnostic : question examinée, preuves recherchées, périmètre, livrable factuel et critères de fin. Lorsque l’humain l’a explicitement autorisé, exécuter cette investigation dans `START-BACKLOG` en lecture seule, sans branche ni mutation de fichiers. Sinon, restituer son cadrage sans l’exécuter. Le rapport doit permettre à l’humain de décider ensuite si une correction distincte est autorisée.

Ne jamais enchaîner diagnostic et correction dans la même étape sans une autorisation humaine ultérieure et explicite.

## 8. Analyser les impacts pertinents

Examiner uniquement les zones réellement concernées parmi :

- routes, pages, génération statique et redirections ;
- données, types, loaders, validateurs et scripts ;
- contenus et langues FR/EN/IT ;
- SEO et sitemap ;
- UI et accessibilité selon `docs/UI-CONTRACT.md` ;
- JavaScript et interactions côté navigateur ;
- dépendances et outils ;
- `.htaccess`, hébergement et déploiement ;
- intégrations externes ;
- documentation et gouvernance.

Ne pas produire une checklist artificielle des zones sans rapport avec le sujet.

Pour les données pédagogiques, confronter types, JSON, validateurs, scripts et décisions éditoriales. Ne jamais modifier un contrat métier uniquement pour satisfaire un validateur. Les décisions normatives de `PASSATION.md` décrivent le contrat attendu ; tout écart avec l’état réel nécessitant un choix doit être soumis à arbitrage humain, sans modifier automatiquement le code ni la documentation.

Pour un sujet de tests ou d’outillage, partir du besoin et des validations utiles. Ne sélectionner automatiquement ni framework de test, ni automatisation de livraison, ni nouvelle dépendance.

## 9. Définir le chantier

Produire :

- le périmètre **IN** ;
- le périmètre **OUT** ;
- les dépendances ;
- les risques ;
- les décisions humaines manquantes ;
- une définition de terminé vérifiable.

Le périmètre doit rester borné. Une branche correspond à un seul chantier cohérent.

Les problèmes adjacents découverts doivent être décrits séparément dans le rapport avec leur lien éventuel. Ne pas les corriger, les ajouter au backlog, les intégrer au périmètre ou élargir la branche. L’humain décidera s’ils deviennent de nouveaux sujets.

## 10. Réserver les décisions à l’humain

L’humain décide notamment :

- du sujet et de sa priorité ;
- de la réactivation d’un chantier différé ;
- de la suppression ou reclassification d’une dette ;
- d’un changement de contrat métier ;
- d’une architecture structurante ;
- d’une dépendance ou d’un outil ;
- d’une suppression de fonctionnalité ;
- du passage diagnostic vers correction ;
- de la requalification backlog vers feature.

Codex ne pose pas directement de questions produit à l’utilisateur pendant ce protocole. Il liste les décisions manquantes, explique leur impact et peut présenter les options factuelles dans son rapport. ChatGPT et l’humain arbitrent ensuite.

## 11. Évaluer le niveau de cadrage

### Cadrage insuffisant

Classer le cadrage insuffisant si le sujet est ambigu ou non démontré, l’objectif indéfini, le périmètre trop large, une décision humaine manque, une correction demandée n’est pas autorisée après diagnostic, le sujet est devenu feature, une dépendance externe nécessaire reste inconnue ou Git est incompatible. Pour une mission limitée au diagnostic read-only, l’absence d’autorisation de correction n’invalide pas son cadrage.

Dans ce cas :

1. lister les informations et décisions manquantes ;
2. expliquer leur effet bloquant ;
3. présenter les options factuelles objectivement identifiables ;
4. ne créer aucune branche de correction ;
5. ne modifier aucun fichier ;
6. produire le rapport et s’arrêter.

### Cadrage suffisant

Classer le cadrage suffisant uniquement si le sujet est confirmé, l’objectif clair, le type de travail identifié, le périmètre borné, les décisions nécessaires prises, la définition de terminé vérifiable et Git conforme.

Passer alors seulement à la décision sur la branche.

## 12. Décider et préparer la branche

### Aucune branche

Aucune branche n’est nécessaire pour un cadrage, audit ou diagnostic strictement read-only. L’investigation explicitement autorisée peut être exécutée selon la section 7 ; le protocole se termine alors sans mutation.

### Branche dédiée

Prévoir par défaut une branche pour toute future modification non triviale de code, données, configuration, dépendances, documentation importante ou structure.

Ne jamais modifier directement `main` dans ce protocole sans décision humaine explicite.

Proposer un nom court, descriptif et lisible, sans présenter un préfixe comme convention globale lorsqu’aucune convention projet n’est normative. Vérifier si la branche existe déjà lorsque nécessaire.

Si le cadrage est suffisant, la future modification autorisée, la branche nécessaire et Git conforme, créer une seule branche depuis le `main` synchronisé. La création de cette branche est la dernière mutation permise par ce protocole.

Après création, vérifier :

- la branche courante ;
- son HEAD et son point de départ ;
- sa relation avec `main` ;
- le working tree et l’index, qui doivent rester propres.

## 13. Identifier les validations futures

Décrire uniquement les validations pertinentes pour la future exécution, par exemple :

- `npm run build` ;
- validateurs et contrôles de données ;
- routes et SEO ;
- UI et accessibilité ;
- contrôles manuels ;
- hébergement, déploiement ou intégrations.

Ne pas lancer inutilement une campagne lourde pendant le cadrage.

Un chantier documentaire significatif peut nécessiter une branche et des contrôles au même titre qu’un chantier de code.

## 14. Arrêt obligatoire avant correction

Après le cadrage et la création éventuelle de la branche, ne jamais :

- corriger le code ou modifier routes, données, styles ou configuration ;
- installer ou mettre à jour une dépendance ;
- lancer une migration ;
- supprimer ou reclasser une dette ;
- modifier le backlog, `PASSATION.md` ou `START-FEATURE.md` ;
- traiter un problème adjacent ;
- réactiver automatiquement un sujet différé ;
- transformer seul la dette en feature ;
- corriger automatiquement après diagnostic ;
- créer une seconde branche ;
- committer la correction ;
- fusionner, rebaser, pousser ou déployer.

`START-BACKLOG` prépare les corrections et permet uniquement l’investigation read-only explicitement autorisée dans son cadre. Toute correction relève ensuite de `IMPLEMENT-FEATURE`, après validation du cadrage et autorisation humaine distincte ; le diagnostic ne fournit jamais cette autorisation à lui seul. Cette autorisation ouvre ensuite le cycle technique jusqu’à REVIEW puis CLOSE-WORK, sous réserve des arrêts humains prévus.

## 15. Rapport obligatoire

Produire un rapport couvrant exactement :

A. dépôt

B. branche initiale

C. HEAD et référence locale `origin/main`

D. état Git et statut de la vérification distante

E. documents lus

F. sujet backlog demandé

G. présence dans le backlog

H. état factuel du sujet

I. classification

J. objectif de la session

K. diagnostic ou correction

L. périmètre IN

M. périmètre OUT

N. impacts Astro

O. dépendances

P. risques

Q. problèmes adjacents découverts

R. décisions humaines manquantes

S. définition de terminé

T. validations futures

U. niveau de cadrage

V. besoin d’une branche

W. branche proposée

X. branche créée ou non

Y. état Git final

Z. confirmation qu’aucune correction n’a été exécutée

## 16. Verdict obligatoire

Terminer par un seul verdict, puis s’arrêter :

- sujet inexploitable ou décision manquante : **START BACKLOG : CADRAGE INSUFFISANT**
- sujet devenu feature : **START BACKLOG : REQUALIFICATION FEATURE NÉCESSAIRE**
- sujet résolu, obsolète ou à reclasser : **START BACKLOG : SUJET À REQUALIFIER HUMAINEMENT**
- cadrage validé sans branche : **START BACKLOG : CADRAGE VALIDÉ — AUCUNE BRANCHE NÉCESSAIRE**
- cadrage validé avec branche créée : **START BACKLOG : CADRAGE VALIDÉ — BRANCHE PRÊTE**
