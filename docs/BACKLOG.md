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
* **État :** lot FR terminé techniquement : scripts FR conservés, couverture audio FR complète et contrôle d’existence physique des assets actif. Les lots EN et IT restent à produire dans des cycles distincts.
* **Pourquoi :** finaliser séparément la couverture audio des trois langues à partir des fiches localisées correspondantes, avec des MP3 statiques, des références traçables et un contrôle d’existence des assets audio.
* **Définition de terminé :** pour chaque lot linguistique, couverture documentée, contenus relus, scripts et audios validés, MP3 générés ponctuellement puis stockés comme assets statiques, association fiche/langue/script/audio traçable, aucune référence locale cassée et contrôle adapté des assets.
* **Dépendances / décisions :** lots EN et IT à lancer par décisions humaines distinctes ; production et validation éditoriales humaines ; aucune génération en temps réel ; politique de repli linguistique définie pour les lots concernés.

## UI et ressources front

### Nettoyer le code, les clés i18n et les assets potentiellement morts

* **Type :** maintenance et nettoyage borné.
* **État :** l’audit a identifié des éléments potentiellement sans consommateur, notamment `getFichesBySousTheme()`, plusieurs sections i18n et certains assets.
* **Pourquoi :** réduire la dette et les ambiguïtés sans supprimer de fonctionnalités sur simple suspicion.
* **Définition de terminé :** consommateurs inventoriés, éléments réellement abandonnés retirés, éléments conservés explicitement justifiés, aucun retrait fonctionnel non décidé.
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
* **État :** le build Astro, Apache/LWS, `.htaccess`, la 404, les routes statiques (blog natif compris) et le formulaire de contact ont des contrats réels avec une procédure locale de continuité URL, mais pas encore une procédure complète validée sur LWS. Les textes légaux mentionnent encore des intégrations qui ne correspondent pas entièrement à la cible actuelle.
* **Pourquoi :** rendre vérifiables le déploiement Astro, la résolution et les redirections des routes du blog sur Apache/LWS, l’endpoint contact, son contrat JSON et la responsabilité du service PHP externe, puis aligner les textes publics sur les services réellement conservés.
* **Continuité des URL sur LWS :** après un déploiement explicitement autorisé, appliquer la [procédure d’envoi](DEPLOIEMENT.md), retirer les anciens fichiers statiques identifiés et valider réellement les statuts 301/200/404, les slashs et l’absence de chaînes/boucles sur Apache/LWS ; contrôler `robots.txt`, `/sitemap.xml`, l’index et ses sitemaps enfants. Compléter le retour humain de fonctionnement des pages sans slash par des relevés HTTP précis, sans boucle après purge du cache LWS, ainsi que la recette exhaustive FR/EN/IT, la 404 réelle et le service PHP de contact. Le retour humain ne clôture pas ces contrôles HTTP. Corpus et preuves : [audit de continuité](audits/url-continuity-2026-10-04/README.md).
* **Formulaire contact à valider :** après transfert des pages Contact et du PHP MIME corrigés, confirmer le POST réel à `/api/contact.php`, ses statuts/JSON et la réception d’un message explicitement autorisé. Vérifier avec LWS l'alignement autorisé de l'enveloppe `mail_php@formation-pour-tous.fr` et du From, ainsi que le nouveau verdict du filtre ; conserver le Reply-To du visiteur. Si une erreur persiste, récupérer la réponse POST et les logs PHP/mail LWS sans données personnelles. Les tests locaux utilisent un transport neutralisé et ne prouvent pas la livraison ni un nouveau score antispam. Voir le [rapport MIME](audits/contact-mail-mime-2026-10-04.md).
* **Définition de terminé :** procédure actuelle documentée et testée, responsabilités explicites, contrôles post-déploiement définis pour les routes, la 404 et les intégrations ; vérifier après déploiement qu’une URL inexistante renvoie bien un statut HTTP 404 réel via Apache/LWS ; Tally retiré des textes ; Google Analytics et newsletter conservés ; mécanisme de consentement Analytics documenté et cohérent avec l’absence de cookies applicatifs annoncée.
* **Dépendances / décisions :** accès et validation humaine de l’hébergement et du service de contact ; validation du responsable éditorial / traitements avant publication des textes légaux ; réintégration effective de Google Analytics, de la newsletter et du consentement à vérifier.
