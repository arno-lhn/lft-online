# PASSATION — LFT Online

## 1. Rôle du document

Ce document est le point de reprise stable de **La Formation pour tous** (`LFT`) et de sa plateforme **LFT Online**. Il permet à une nouvelle session humaine, ChatGPT ou Codex de comprendre le projet sans dépendre d’une conversation antérieure.

Il route vers les sources pertinentes et résume seulement les invariants durables. Il ne remplace ni la documentation spécialisée, ni le backlog, ni le code et les données réels.

## 2. Hiérarchie documentaire

La porte d’entrée humaine est `README.md`. Pour les agents, l’ordre de lecture est `AGENTS.md`, puis `PASSATION.md`, puis la documentation spécialisée pertinente. Les rôles des sources sont :

1. `README.md` — présentation humaine concise du dépôt ;
2. `AGENTS.md` — routage des agents et règles minimales propres à l’environnement ;
3. `PASSATION.md` — compréhension globale et reprise de contexte ;
4. documentation spécialisée — notamment `docs/UI-CONTRACT.md` pour l’UI, l’UX, la cohérence visuelle et l’accessibilité cognitive ;
5. `docs/BACKLOG.md` — source unique des sujets ouverts et dettes suivies, à consulter lorsque le chantier le nécessite ;
6. protocole opérationnel adapté au chantier.

Les protocoles validés sont `docs/prompts/START-FEATURE.md` pour un nouveau besoin produit ou technique cohérent et `docs/prompts/START-BACKLOG.md` pour une dette, une maintenance, un diagnostic, un audit, un travail de qualité, de documentation, de nettoyage borné ou un sujet déjà suivi. Un sujet explicitement demandé par l’humain peut utiliser `START-BACKLOG` sans inscription préalable au backlog. Ces protocoles cadrent et préparent le chantier sans autoriser automatiquement sa correction ; `START-BACKLOG` permet aussi l’investigation strictement read-only explicitement demandée, sans branche ni mutation de fichiers.

Après validation humaine du cadrage et autorisation d'exécution, `docs/prompts/IMPLEMENT-FEATURE.md` guide l'exécution. `docs/prompts/REVIEW-FEATURE.md` contrôle ensuite le résultat ; les corrections bornées peuvent renvoyer automatiquement vers IMPLEMENT puis REVIEW. Après revue réussie et validation humaine applicable, `docs/prompts/CLOSE-WORK.md` clôture le chantier techniquement et documentairement avant toute opération Git sensible.

Le code, les configurations et les données réelles décrivent l’état effectivement implémenté. La documentation explicitement normative décrit le contrat ou l’état attendu. Tout écart doit être signalé, sans modifier automatiquement le code pour suivre la documentation ni la documentation pour suivre le code. Un écart normatif nécessitant un choix doit être soumis à arbitrage humain.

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

Le formulaire de contact appelle le service PHP externe au build à `/api/contact.php` sur le même domaine en production. `PUBLIC_CONTACT_ENDPOINT` configure uniquement le serveur de développement ; une adresse locale ne doit pas être intégrée au build public. Le blog est natif Astro dans ce dépôt : la collection Markdown/frontmatter sous `src/content/blog/` est validée par le modèle partagé `src/lib/blog-model.ts`. Ses routes FR/EN/IT sont générées dans le build principal et utilisent le shell institutionnel. Le contrat éditorial, les routes et les preuves sont décrits dans `docs/BLOG.md`.

## 4. Routes et fiches pédagogiques

Les pages suivent le routing fichier Astro et sont produites comme pages HTML statiques. Les fiches pédagogiques utilisent trois familles de routes localisées :

- `/fr/fiche/[slug]` ;
- `/en/sheet/[slug]` ;
- `/it/scheda/[slug]`.

Les slugs sont localisés et les pages sont générées au build par `getStaticPaths()`. Les données métier résident sous `src/content/fiches/` et sont chargées par les mécanismes actuels de `src/lib/loadFiche.ts`. Les fiches simples et multi-services doivent rester conformes au modèle courant.

Les pages d’exploration légitimes sont `/fr/explorer`, `/en/explore` et `/it/esplora`. L’ancienne route `/annuaire` n’est pas un contrat à conserver.

## 5. Données pédagogiques

Le champ canonique de présentation d’une fiche ou d’un service est `description`. L’ancien champ de médiation a été retiré du modèle et du corpus.

`recommandable` est un booléen strict. Toutes les fiches de la V1 utilisent actuellement `false` ; elles pourront être rendues candidates à de futures recommandations contextuelles individuellement, sans que cette valeur conditionne leur publication ou leur accès direct.

Toute source vidéo doit renseigner `dureeSecondes` avec sa durée réelle, exprimée en secondes sous la forme d’un nombre strictement positif. Une durée inconnue doit rester signalée comme donnée manquante plutôt que recevoir une valeur estimée.

Lorsqu’une fiche demande d’accéder à un site, un service ou une plateforme en ligne et qu’un point d’entrée officiel, stable et pertinent existe, le contenu pédagogique localisé doit fournir ce lien officiel sous une forme directement exploitable et cliquable. Cette règle s’applique aux langues présentes et futures. Elle ne requiert pas de lien pour une simple mention de marque et ne doit jamais conduire à inventer une URL, utiliser un résultat de recherche, un site tiers ou un raccourcisseur. Lorsque le point d’entrée dépend d’un territoire ou d’un organisme local et qu’aucune URL générique fiable n’existe, le cas doit être signalé plutôt que rempli artificiellement.

## 6. Internationalisation et médias

La graphie éditoriale officielle de la marque est **La Formation pour tous**.
Conserver ce nom propre français, avec cette casse exacte, dans les trois langues :
UI, copywriting, traductions, métadonnées, textes alternatifs, contenus éditoriaux,
articles et textes institutionnels. La forme « La Formation pour Tous » et les
autres variantes de casse ne doivent pas être introduites dans ces contenus.
Cette règle ne renomme pas les identifiants, fichiers, routes, slugs ou URL et ne
réécrit pas les citations explicitement historiques. Les documents actuels et
normatifs suivent la graphie officielle.

Les langues prises en charge sont le français, l’anglais et l’italien. Les textes communs se trouvent dans les catalogues i18n et les contenus pédagogiques dans les données localisées des fiches.

Toute évolution éditoriale doit traiter les trois langues lorsque son périmètre le requiert. La finalisation des contenus et l’industrialisation des médias audio restent suivies dans `docs/BACKLOG.md`. Aucune nouvelle langue n’est actuellement décidée.

## 7. SEO, routing et hébergement

Le site produit de vraies pages HTML statiques. Le layout de base gère les URL canonical, les variantes `hreflang` et `x-default`. Une page 404 statique existe et `public/.htaccess` porte des contrats Apache de redirection, résolution des routes statiques et gestion de la 404.

Les layouts exigent un `title` et une `description` explicites, sans repli français. Chaque page localisée les fournit depuis ses données dans la langue de la page. Les fiches utilisent leur titre localisé et la description affichée au premier rendu : celle de la fiche simple ou du service par défaut pour une multi-services, comme dans le catalogue. Le nom du site provient du catalogue de la même langue. Toute future langue doit fournir ces sources ; leur qualité linguistique reste à valider humainement.

Le build génère automatiquement le sitemap avec `@astrojs/sitemap`, selon les filtres de `astro.config.mjs`. Il reprend les URL canoniques FR/EN/IT, y compris les fiches et les routes du blog natif produites par `getStaticPaths()` (articles, index, catégories et pagination, états vides inclus). Le blog conserve un slash final ; seuls ses trois index principaux annoncent des équivalences `hreflang`. Les relations linguistiques restent portées par les canonical et `hreflang` des pages HTML.

Le fichier public `robots.txt` autorise l’exploration et annonce `https://formation-pour-tous.fr/sitemap-index.xml`. L’ancien `/sitemap.xml` est redirigé en 301 vers cet index ; son ancien fichier physique doit être retiré lors de l’envoi. La préparation et les contrôles HTTP de continuité sont décrits dans [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md).

L’hébergement actuel repose sur Apache/LWS. La procédure complète de déploiement n’est pas encore une source normative : sa formalisation et la vérification des intégrations externes sont suivies dans le backlog.

## 8. UI et accessibilité

Le shell institutionnel suit l'ordre `SiteHeader` → contenu → `SiteSupport` →
`SiteFooter`. `SiteLayout` injecte automatiquement la section « Découvrir et
soutenir notre démarche » sur toutes ses pages, blog compris. Cette section et
ses trois actions localisées appartiennent au shell, sans insertion dans les
templates de pages. Elle est absente de `AppLayout` et du shell applicatif.

La homepage institutionnelle (`/fr`, `/en`, `/it`) est rendue par
`src/components/HomePage.astro`. Ses textes restent dans `homepage` des catalogues
i18n : hero, démarche ouverte à six principes, terrain/comité pédagogique,
trois portes Utiliser / Comprendre / Expérimenter, puis Contact. Les CTA utilisent
les routes localisées existantes. Sa description SEO dédiée provient de
`homepage.seo.description`.

Les textes propres au soutien résident dans `siteSupport`, sans dépendance aux
anciennes branches de la homepage. Après ses trois blocs, `SiteSupport` présente
une mention institutionnelle ESS localisée, informative et sans lien ni CTA.
Son logo local unique, `src/assets/logo-ess.png`, est importé statiquement et rendu
avec `Image` d'`astro:assets`, avec dimensions intrinsèques et alternative localisée.

`docs/UI-CONTRACT.md` est la source normative spécialisée pour l’UI, l’UX, la cohérence visuelle, l’accessibilité cognitive et leurs validations. Toute évolution concernée doit le lire et le respecter sans recopier ses règles ici.

Les validations humaines d’accessibilité et d’usage restent un chantier ouvert dans `docs/BACKLOG.md`.

## 9. Statut des documents de routage

- `README.md` est la porte d’entrée humaine concise du dépôt.
- `AGENTS.md` est le point d’entrée principal des agents.
- `CLAUDE.md` est un routeur minimal vers `AGENTS.md` et `PASSATION.md` ; il ne porte pas de gouvernance concurrente.

## 10. Principes Git

- Pour un nouveau cadrage `START-FEATURE` ou `START-BACKLOG`, partir de `main`, avec working tree et index propres, synchronisé avec la référence locale `origin/main` ; sa fraîcheur distante n’est pas présumée.
- Pour une reprise d’`IMPLEMENT-FEATURE` ou une `REVIEW-FEATURE`, conserver la branche du chantier et confronter les modifications attendues au rapport précédent ; leur présence n’impose ni retour sur `main` ni nettoyage du working tree.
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

Le cycle durable est : cadrage avec `START-FEATURE` ou `START-BACKLOG`, validation humaine du cadrage, autorisation d'exécution, IMPLEMENT, contrôles et corrections bornées, REVIEW, éventuelle boucle IMPLEMENT/REVIEW, validation humaine uniquement lorsqu'une preuve humaine est requise, puis CLOSE-WORK. CLOSE-WORK vérifie le backlog, PASSATION et les documents normatifs concernés. Commit, fusion, push et déploiement restent des étapes distinctes soumises à autorisation ; un résultat automatique vert ou une clôture documentaire propre ne les autorise pas.

Une feature significative utilise `docs/prompts/START-FEATURE.md`. Ce protocole cadre le besoin et Git, identifie une branche adaptée et s’arrête avant développement tant que le cadrage n’est pas validé. Ses comportements principaux doivent être associés avant développement à des preuves prévues, proportionnées au risque : automatisées lorsque le résultat est déterministe, humaines lorsque la qualité dépend réellement d’un jugement d’usage, visuel, éditorial, pédagogique ou d’accessibilité. Les tests et contrôles validés font partie du contrat de la feature et ne sont pas ajustés pour convenir à l’implémentation sans nouvel arbitrage humain.

Un sujet déjà suivi doit être lu dans `docs/BACKLOG.md` puis cadré avec `docs/prompts/START-BACKLOG.md`. Un diagnostic, audit, travail documentaire, de qualité ou de nettoyage explicitement demandé peut être cadré sans entrée préalable. Une investigation strictement read-only explicitement autorisée peut être exécutée dans ce protocole sans branche ; sa correction nécessite une autorisation distincte et, lorsqu’approprié, une branche dédiée. Une entrée backlog n’autorise jamais son exécution et un sujet différé n’est jamais repris automatiquement.

## 13. Validations de référence

`npm run check` est le point d'entrée de référence avant revue pour les changements de code, données, configuration et outillage de validation. Il exécute dans l'ordre, avec arrêt sur échec :

1. `npm run check:types` : diagnostics Astro/TypeScript ;
2. `npm run check:data` : `npm run check:brand` vérifie la graphie de marque dans les valeurs des catalogues i18n et le corpus éditorial JSON/Markdown actif, hors exemples de code ; puis corpus pédagogique complet et cas contrôlés du validateur, ainsi que `npm run test:blog` pour le schéma, le modèle et le corpus Markdown réel ;
3. `npm run build` : génération statique fraîche ;
4. `npm run check:dist` : `node scripts/check-dist.mjs` vérifie les routes attendues et la 404, les collisions dans les destinations attendues, les langues HTML, les chemins des index de recherche, le sitemap Astro et les canonical et `hreflang` FR/EN/IT ; `npm run check:metadata` compare les titres et descriptions du HTML aux sources localisées (pages statiques, fiches simples et multi-services, hors racine et 404), découvre les langues depuis les catalogues et rejette les pages sans contrat de contrôle ; `npm run check:fonts` vérifie les références HTML/CSS aux variantes WOFF2 locales d’Inter et Playfair Display, les graisses, les usages CSS et les fallbacks ; puis `npm run test:breadcrumb` (`node scripts/check-breadcrumb.mjs`) vérifie le fil d’Ariane visible et son `BreadcrumbList` sur les pages institutionnelles concernées, ainsi que leur absence sur les pages exclues ; `npm run check:site-shell` contrôle la séparation des shells, la section de soutien avec son bloc ESS, les menus institutionnels et la destination TikTok officielle ; `npm run check:homepage` vérifie la structure, les CTA, les routes et le contenu FR/EN/IT, confronte le français à `scripts/fixtures/homepage-fr.md` et contrôle la migration des textes de soutien ; `npm run check:blog` contrôle les routes et le HTML du blog ;
5. `npm run test:search` : calibration du moteur sur les index de ce build.

`npm run test:blog:fixtures` complète ces preuves avec un corpus isolé et des builds négatifs ; ses usages et limites sont décrits dans `docs/BLOG.md`.

Les sous-commandes restent utilisables seules pour une boucle rapide. `node scripts/check-data/check-fiche.mjs <fiche-id>` valide une fiche ; `npm run test:validator` vérifie le rejet de quelques cas invalides dans des copies temporaires. L'unicité des slugs par langue est un contrôle du corpus complet. Les champs nullable et optionnels le restent ; la validation structurelle ne certifie pas la qualité éditoriale ou la durée réelle des vidéos.

Les commandes `check:dist` et `test:search` exigent un build frais préalable ; seules, elles ne vérifient pas sa fraîcheur. `check:dist` ne couvre pas tous les liens internes, les liens externes, le SEO exhaustif ou le statut HTTP réel. Le build ne remplace pas le typage dédié et aucun de ces contrôles ne garantit le fonctionnement navigateur ou Apache/LWS.

Une modification strictement documentaire sans effet sur le site peut se limiter à une revue du diff et des références, avec justification. Pour les autres changements, commencer par les contrôles ciblés : données pour le corpus, recherche pour le moteur ou les contenus indexés, typage pour le code. Avant restitution, exécuter le contrôle global sur l'état final. Compléter selon les risques par les observations humaines pertinentes : UI et accessibilité selon `docs/UI-CONTRACT.md`, qualité éditoriale, PDF/médias et intégrations réelles.

Le socle utilise des scripts Node ciblés, sans framework général de tests ni CI. Une erreur préexistante ou hors périmètre doit être rapportée avant toute correction supplémentaire ; ne jamais modifier une attente métier pour faire passer un contrôle.

## 14. Reprendre une session

Après une interruption :

1. lire `AGENTS.md` ;
2. lire `PASSATION.md` ;
3. lire la documentation spécialisée pertinente ;
4. consulter `docs/BACKLOG.md` si le travail concerne un sujet ouvert ;
5. vérifier la racine du dépôt, la branche, les révisions et le working tree ;
6. identifier précisément le chantier et les décisions encore nécessaires avant toute modification.

Utiliser ensuite le protocole approprié : nouveau cadrage vers `docs/prompts/START-FEATURE.md` ou `docs/prompts/START-BACKLOG.md`, exécution déjà autorisée vers `docs/prompts/IMPLEMENT-FEATURE.md`, revue vers `docs/prompts/REVIEW-FEATURE.md`, puis clôture vers `docs/prompts/CLOSE-WORK.md`, sous `docs/prompts/`. Pour une reprise d'implémentation, conserver la branche du chantier et vérifier les modifications attendues selon le dernier rapport.

## 15. Mise à jour de ce document

Modifier `PASSATION.md` uniquement lorsqu’un invariant durable ou une règle de gouvernance importante change. Ne pas le mettre à jour après chaque commit ou petite évolution, ne pas y enregistrer l’historique et ne pas y recopier le backlog.
