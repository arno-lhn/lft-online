# Backlog — LFT Online Astro

## Rôle et règles

Ce backlog contient uniquement les sujets ouverts du projet Astro. Une entrée ne vaut jamais autorisation automatique d’exécution : les objectifs, priorités, décisions métier et reprises de sujets différés restent humains.

Les diagnostics sont séparés des corrections. Les travaux terminés sont retirés du backlog au lieu d’y rester comme historique. Le code et la documentation normative spécialisée prévalent sur ce document.

Les protocoles `START-FEATURE.md` et `START-BACKLOG.md` sont en cours de reconstruction. Lorsqu’ils existeront, les futures features seront lancées avec le premier et les sujets de fond seront cadrés avec le second.

## Features futures

### Cadrer le futur Assistant CV

* **Type :** feature future — prêt à cadrer.
* **État :** besoin produit confirmé ; solution métier, UX et technique non cadrée.
* **Pourquoi :** concevoir un nouvel Assistant CV accessible à partir du `main` Astro du moment. Le prototype historique `prototype/assistant-lft-cv` pourra être consulté après validation du cadrage, sans constituer une base imposée ni autoriser un cherry-pick automatique.
* **Définition de terminé :** besoin, publics, parcours, données, contraintes, accessibilité, critères d’acceptation et hors périmètre validés humainement.
* **Dépendances / décisions :** cadrage humain ; lancement futur via `START-FEATURE.md` lorsqu’il existera.

## Internationalisation et médias pédagogiques

### Finaliser l’i18n et industrialiser les médias audio FR/EN/IT

* **Type :** chantier éditorial et outillage — dépendance humaine.
* **État :** contenus et médias partiellement complétés ; périmètre limité au français, à l’anglais et à l’italien.
* **Pourquoi :** mesurer la couverture réelle, compléter et faire valider les contenus, préparer pour les fiches des scripts audio pédagogiques d’environ 90 secondes maximum, puis produire les audios FR/EN/IT avec les moyens ElevenLabs disponibles.
* **Définition de terminé :** couverture documentée, contenus relus, scripts et audios validés, MP3 générés ponctuellement puis stockés comme assets statiques, association fiche/langue/script/audio traçable.
* **Dépendances / décisions :** production et validation éditoriales humaines ; aucune nouvelle langue ni génération en temps réel.

## Qualité et validation humaine

### Organiser les validations humaines d’accessibilité et d’usage

* **Type :** qualité — dépendance humaine.
* **État :** règles UI et accessibilité cognitive documentées ; protocole de validation humaine à formaliser.
* **Pourquoi :** vérifier l’usage réel au clavier, avec agrandissement du texte, sur mobile, dans les trois langues et avec les technologies d’assistance pertinentes, puis tester avec des utilisateurs lorsque possible.
* **Définition de terminé :** périmètre et méthode validés, sessions tracées, constats qualifiés et suivis, sans revendication de conformité non démontrée.
* **Dépendances / décisions :** participants, appareils, technologies d’assistance et méthode de restitution à définir humainement.

## Diagnostics et dettes Astro confirmées

### Reconstruire et aligner la gouvernance documentaire Astro

* **Type :** documentation — chantier en cours.
* **État :** backlog en reconstruction ; documents de reprise et protocoles opérationnels absents ou datés ; README encore générique ; `AGENTS.md` et `CLAUDE.md` dupliqués.
* **Pourquoi :** établir une gouvernance courte, cohérente et sans duplication autour du backlog, de `PASSATION.md`, des futurs protocoles, du routage minimal des agents et des sources spécialisées.
* **Définition de terminé :** documents cibles créés et reliés, README adapté au projet, document de migration requalifié ou archivé, duplication `AGENTS.md`/`CLAUDE.md` traitée.
* **Dépendances / décisions :** valider la hiérarchie documentaire et le rôle futur de `CLAUDE.md`.

### Aligner le contrat et les validations des données pédagogiques

* **Type :** dette de données — prêt à cadrer.
* **État :** types TypeScript, JSON, audit, validateur et documentation normative ne sont pas parfaitement alignés.
* **Pourquoi :** rendre le modèle et ses contrôles cohérents. `descriptionMediation` est conservé. `recommandable` doit devenir strictement `true` ou `false` et indiquer si une fiche peut être candidate à un futur système de recommandations contextuelles, sans conditionner sa publication.
* **Définition de terminé :** types, corpus JSON, scripts d’audit, validateur et documentation normative alignés sur ces décisions et validés sur l’ensemble du corpus.
* **Dépendances / décisions :** attribution éditoriale des valeurs `recommandable` actuellement indéterminées ; aucune logique de recommandation à développer dans ce chantier.

### Définir et générer le sitemap Astro

* **Type :** diagnostic SEO/routing puis correction.
* **État :** canonical et `hreflang` existent, mais aucun sitemap ni mécanisme de génération n’est présent.
* **Pourquoi :** produire de manière reproductible les URL Astro pertinentes pour FR/EN/IT et contrôler leur validité.
* **Définition de terminé :** périmètre validé, génération automatique reproductible, URL et variantes linguistiques vérifiées.
* **Dépendances / décisions :** décider explicitement de l’articulation avec le blog séparé avant l’implémentation.

### Retirer la route legacy `/annuaire`

* **Type :** dette de routing — correction cadrée.
* **État :** ancienne route de migration sans vocation à être reconstruite ; les routes légitimes sont `/fr/explorer`, `/en/explore` et `/it/esplora`.
* **Pourquoi :** supprimer le doublon obsolète tout en conservant les pages Explorer actuelles.
* **Définition de terminé :** dépendances vérifiées, route retirée et, si nécessaire, redirection propre vers `/fr/explorer`, sans second annuaire.
* **Dépendances / décisions :** confirmer le besoin de redirection avant suppression.

### Documenter et vérifier le déploiement et les intégrations externes

* **Type :** documentation et diagnostic d’exploitation.
* **État :** le build Astro, Apache/LWS, `.htaccess`, la 404, les routes statiques, le blog séparé et le formulaire de contact ont des contrats réels mais pas de procédure normative actuelle et complète.
* **Pourquoi :** rendre vérifiables le déploiement Astro, l’intégration minimale du blog, l’endpoint contact, son contrat JSON et la responsabilité du service PHP externe.
* **Définition de terminé :** procédure actuelle documentée et testée, responsabilités explicites, contrôles post-déploiement définis pour les routes, la 404 et les intégrations.
* **Dépendances / décisions :** accès et validation humaine de l’hébergement et du service de contact.

### Cadrer un socle minimal de validations automatisées Astro

* **Type :** diagnostic qualité.
* **État :** aucune suite de tests générale ni choix d’outil n’est arrêté ; le build et les scripts de données fournissent seulement des contrôles partiels.
* **Pourquoi :** déterminer le minimum utile pour la génération des routes, les fiches, la 404, la structure, les interactions critiques, les contrôles accessibles automatisables et d’éventuelles fixtures invalides.
* **Définition de terminé :** périmètre, valeur attendue, niveaux de test et critères de réussite définis avant tout choix d’outil ou d’intégration.
* **Dépendances / décisions :** articuler le cadrage avec le contrat des données et le fonctionnement réel du déploiement.
