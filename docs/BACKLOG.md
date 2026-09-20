# Backlog — LFT Online Astro

## Rôle et règles

Ce backlog contient uniquement les sujets ouverts du projet Astro. Une entrée ne vaut jamais autorisation automatique d’exécution : les objectifs, priorités, décisions métier et reprises de sujets différés restent humains.

Les diagnostics sont séparés des corrections. Les travaux terminés sont retirés du backlog au lieu d’y rester comme historique. Le code et la documentation normative spécialisée prévalent sur ce document.

Les protocoles `docs/prompts/START-FEATURE.md` et `docs/prompts/START-BACKLOG.md` sont validés. Les nouvelles features sont cadrées avec le premier et les sujets de fond avec le second.

## Features futures

### Cadrer le futur Assistant CV

* **Type :** feature future — prêt à cadrer.
* **État :** besoin produit confirmé ; solution métier, UX et technique non cadrée.
* **Pourquoi :** concevoir un nouvel Assistant CV accessible à partir du `main` Astro du moment. Le prototype historique `prototype/assistant-lft-cv` pourra être consulté après validation du cadrage, sans constituer une base imposée ni autoriser un cherry-pick automatique.
* **Définition de terminé :** besoin, publics, parcours, données, contraintes, accessibilité, critères d’acceptation et hors périmètre validés humainement.
* **Dépendances / décisions :** cadrage humain ; lancement futur via `docs/prompts/START-FEATURE.md`.

## Internationalisation et médias pédagogiques

### Finaliser l’i18n et industrialiser les médias audio FR/EN/IT

* **Type :** chantier éditorial et outillage — dépendance humaine.
* **État :** contenus FR/EN/IT à relire et valider, couverture audio encore faible ; certaines références MP3 sont absentes et le contrôle courant ne vérifie pas l’existence physique des médias référencés.
* **Pourquoi :** mesurer la couverture réelle, compléter et faire valider les contenus, préparer pour les fiches des scripts audio pédagogiques d’environ 90 secondes maximum, puis produire les audios FR/EN/IT avec les moyens ElevenLabs disponibles. Le chantier doit aussi fiabiliser les références locales et définir un contrôle d’existence des assets audio.
* **Définition de terminé :** couverture documentée, contenus relus, scripts et audios validés, MP3 générés ponctuellement puis stockés comme assets statiques, association fiche/langue/script/audio traçable, aucune référence locale cassée et contrôle adapté des assets.
* **Dépendances / décisions :** production et validation éditoriales humaines ; aucune nouvelle langue ni génération en temps réel ; politique de repli linguistique à cadrer dans ce chantier.

### Garantir les métadonnées SEO dans la langue de chaque page

* **Type :** SEO et internationalisation.
* **État :** certaines fiches EN/IT peuvent hériter de métadonnées génériques françaises ; le contrat attendu est désormais que chaque page porte des métadonnées dans sa propre langue.
* **Pourquoi :** éviter des pages anglaises ou italiennes avec `title` ou `description` françaises et rendre cette règle durable pour toute future langue.
* **Définition de terminé :** métadonnées `title` et `description` cohérentes avec la langue de chaque page concernée, y compris les fiches simples et multi-services, avec contrôles ciblés sur le HTML généré.
* **Dépendances / décisions :** choix éditoriaux de formulation et stratégie des descriptions SEO par type de page.

## SEO et routing

### Retirer les pages de résultats du sitemap tout en conservant noindex

* **Type :** SEO technique.
* **État :** les pages `/fr/resultats`, `/en/results` et `/it/risultati` sont destinées à rester en `noindex`, mais elles sont actuellement présentes dans le sitemap.
* **Pourquoi :** aligner le sitemap avec la politique d’indexation décidée.
* **Définition de terminé :** pages de résultats toujours en `noindex`, absentes du sitemap, et contrôles automatisés alignés sur ce contrat.
* **Dépendances / décisions :** décision humaine prise : ces pages ne doivent pas être indexées.

### Rendre la 404 multilingue et définir sa politique SEO

* **Type :** routing, i18n et SEO.
* **État :** la 404 actuelle est uniquement française et sa politique `robots`, canonical et `hreflang` n’est pas explicitement définie.
* **Pourquoi :** présenter une erreur cohérente avec la langue de navigation et adopter une politique compatible avec les moteurs de recherche et les outils de type Search Console.
* **Définition de terminé :** 404 multilingue FR/EN/IT, comportement SEO explicitement défini et cohérent, statut HTTP réel vérifié sur l’environnement cible.
* **Dépendances / décisions :** principe multilingue validé ; choix technique final sur `noindex`, canonical et `hreflang` à cadrer selon les bonnes pratiques et le comportement d’Apache/LWS.

## UI et ressources front

### Charger réellement Inter et Playfair Display

* **Type :** UI, performance et intégration front.
* **État :** le contrat UI prescrit Inter pour l’interface et Playfair Display pour les titres, mais le dépôt ne garantit pas actuellement leur chargement.
* **Pourquoi :** rendre le rendu typographique conforme au contrat sans dépendre des polices éventuellement installées chez l’utilisateur.
* **Définition de terminé :** Inter et Playfair Display effectivement chargées selon une méthode compatible avec la performance, l’hébergement et la politique de confidentialité, avec repli système explicite.
* **Dépendances / décisions :** décision humaine prise de charger réellement les deux polices ; méthode de chargement à cadrer.

### Nettoyer le code, les clés i18n et les assets potentiellement morts

* **Type :** maintenance et nettoyage borné.
* **État :** l’audit a identifié des éléments potentiellement sans consommateur, notamment `getFichesBySousTheme()`, plusieurs sections i18n et certains assets. Le favicon final n’est pas encore défini et ne doit pas être supprimé par défaut.
* **Pourquoi :** réduire la dette et les ambiguïtés sans supprimer de fonctionnalités sur simple suspicion.
* **Définition de terminé :** consommateurs inventoriés, éléments réellement abandonnés retirés, éléments conservés explicitement justifiés, aucun retrait fonctionnel non décidé ; favicon final créé ou son traitement séparément cadré.
* **Dépendances / décisions :** confirmer l’abandon de chaque élément avant suppression ; chantier séparé du reste.

## Qualité et validation humaine

### Organiser les validations humaines d’accessibilité et d’usage

* **Type :** qualité — dépendance humaine.
* **État :** règles UI et accessibilité cognitive documentées ; protocole de validation humaine à formaliser.
* **Pourquoi :** vérifier l’usage réel au clavier, avec agrandissement du texte, sur mobile, dans les trois langues et avec les technologies d’assistance pertinentes, puis tester avec des utilisateurs lorsque possible.
* **Définition de terminé :** périmètre et méthode validés, sessions tracées, constats qualifiés et suivis, sans revendication de conformité non démontrée.
* **Dépendances / décisions :** participants, appareils, technologies d’assistance et méthode de restitution à définir humainement.

## Diagnostics et dettes Astro confirmées

### Requalifier l’outil d’audit du corpus pédagogique

* **Type :** diagnostic et outillage de données — à traiter avec le contrat des données pédagogiques.
* **État :** `src/script-mig/audit-fiches.mjs` est le dernier outil issu de la migration encore conservé. Sa capacité d’audit reste potentiellement utile, mais son contrat n’est pas aligné avec le modèle de données courant et il ne constitue pas un outil normatif actuel. Le champ `actif` est actuellement utilisé pour filtrer le catalogue.
* **Pourquoi :** confronter son comportement aux types, JSON, loader et validations actuels avant de décider s’il doit devenir un outil durable, et aligner les validations sur le contrat métier courant.
* **Définition de terminé :** contrat d’audit aligné et rôle explicite ; emplacement, sortie générée et éventuelle intégration à l’outillage courant décidés ; sens de `actif` documenté comme « caché du catalogue » sans dépublication automatique ; traitement du champ isolé `dateAjout` arbitré.
* **Dépendances / décisions :** décision humaine prise : `actif: false` signifie caché du catalogue mais la fiche peut rester directement accessible ; traiter ce besoin avec le chantier d’alignement du contrat et des validations des données pédagogiques.

### Documenter et vérifier le déploiement, les intégrations externes et les textes légaux

* **Type :** documentation, exploitation et conformité éditoriale.
* **État :** le build Astro, Apache/LWS, `.htaccess`, la 404, les routes statiques, le blog séparé et le formulaire de contact ont des contrats réels mais pas de procédure normative actuelle et complète. Les textes légaux mentionnent encore des intégrations qui ne correspondent pas entièrement à la cible actuelle.
* **Pourquoi :** rendre vérifiables le déploiement Astro, l’intégration minimale du blog, l’endpoint contact, son contrat JSON et la responsabilité du service PHP externe, puis aligner les textes publics sur les services réellement conservés.
* **Définition de terminé :** procédure actuelle documentée et testée, responsabilités explicites, contrôles post-déploiement définis pour les routes, la 404 et les intégrations ; Tally retiré des textes ; Google Analytics et newsletter conservés ; mécanisme de consentement Analytics documenté et cohérent avec l’absence de cookies applicatifs annoncée.
* **Dépendances / décisions :** accès et validation humaine de l’hébergement et du service de contact ; validation du responsable éditorial / traitements avant publication des textes légaux ; réintégration effective de Google Analytics, de la newsletter et du consentement à vérifier.
