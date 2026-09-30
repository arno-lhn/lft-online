# Blog Astro — cycle de réalisation

État courant : chantier implémenté, revu et recette humaine déclarée terminée et
validée par l'utilisateur. Clôture finale consignée en fin de document. Les
sections de cycle ci-dessous sont historiques : leurs attentes initiales,
échecs intermédiaires et validations alors en attente ne décrivent pas l'état
final. Le contrat durable à jour est dans [BLOG.md](BLOG.md).

Les anciennes commandes de recette sur fixtures ci-dessous sont archivées et
ne doivent plus être utilisées. L'infrastructure interne actuelle est pilotée
uniquement par `npm run test:blog:fixtures` ; elle n'est pas un workflow éditorial.

## START-FEATURE (2026-09-27)

- A–D. Dépôt `D:/dev_lab/07_lft/lft-online`, branche initiale `feature/blog` ; HEAD,
  `main` et référence locale `origin/main` : `a4f9da796cf76185b6406cb50ac2b4bd7bf4229b`.
  Working tree et index propres. Aucune interrogation du distant.
- E. Lecture intégrale : AGENTS, PASSATION, UI-CONTRACT, START-FEATURE,
  IMPLEMENT-FEATURE, REVIEW-FEATURE, CLOSE-WORK et CDC fourni sur le Bureau
  (`C:/Users/arnau/Desktop/cdc-blog-lft.md`). Aucun autre CDC dans le dépôt.
  Le backlog n'est pas nécessaire au cadrage de ce nouveau besoin.
- F–H. Moteur éditorial natif pour les lecteurs FR/EN/IT, permettant de publier
  par ajout d'un Markdown valide, avec navigation institutionnelle et ressources.
- I. IN : modèle, routes, catégories, pagination 13/12, articles, synthèse,
  partage, rebond, i18n, SEO, sitemap, validations et fixtures techniques.
- J. OUT : migration historique, recherche blog, traductions reliées, CMS,
  backend, dépendances nouvelles, Git sensible et déploiement.
- K–L. Collection Astro `blog` sous `src/content/blog`, identifiants de collection
  fondés sur les fichiers (aucun écrasement des slugs avant contrôle). Schéma
  partagé avec les tests ; unicité des routes contrôlée sur tout le corpus.
  Routes `/{lang}/blog/`, `{slug}/`, `page/{n}/` et `category/{id}/[page/{n}/]`.
  Les catégories sont des listes SSG paginées, sans hero ; seul l'index principal
  page 1 possède une hero. Tri date décroissante, slug comme départage stable.
- M. Catégories et interface dans les catalogues FR/EN/IT ; langue du header
  toujours vers l'index cible, indépendante des relations SEO.
- N. Slash final préservé pour le blog uniquement, conformément au contrat
  Apache historique. Canonical et sitemap concordants. Hreflang FR/EN/IT et
  x-default sur les trois index principaux seulement ; aucun sur articles,
  catégories ou pagination. Index vide indexable, explicite, avec canonical,
  alternates et sitemap comme les autres pages de navigation institutionnelle.
- O. SiteLayout/Header/Footer réutilisés, breadcrumb intermédiaire facultatif,
  lecture étroite et tokens existants. Recette visuelle et d'usage obligatoire.
- P. Partage par URL canonique accessible et copie native progressive ; calcul
  déterministe indicatif du temps de lecture (200 mots/minute, minimum 1).
  Aucun package ajouté. Introduction Markdown puis bloc keyPoints puis suite.
- Q. HelloAsso réutilisé. Les réécritures Apache vers le stockage Jekyll doivent
  disparaître ; ses redirections publiques historiques sont préservées.
- R. Régressions SEO/shell, collisions, publication accidentelle de fixtures,
  datation et pagination : preuves ci-dessous. Apache réel hors preuve locale.
- S. Aucune décision structurante manquante. Avec un seul article dans une langue,
  aucun autre article ne peut être proposé : retour index ; pour le plus ancien,
  autre article plus récent de la même langue si disponible.
- T–U. Matrice ci-dessous, figée avant développement. Fixtures hors corpus
  éditorial ; build normal initialement vide et build de recette distinct.
- V–X. Cadrage suffisant. Branche déjà créée humainement et vérifiée, conservée.
  Autorisation utilisateur explicite de poursuivre immédiatement vers IMPLEMENT.
- Y–Z. État Git inchangé et aucun développement au terme du cadrage en lecture.

**START FEATURE : CADRAGE VALIDÉ — BRANCHE PRÊTE**

## Matrice de preuves

| Comportement | Scénario | Résultat attendu | Preuve prévue | Nature |
|---|---|---|---|---|
| Frontmatter | valides, absents, types erronés, date invalide, slug invalide | acceptation/rejet strict | test:blog, build | automatique |
| Langues, catégories, tags, keyPoints | inconnus, listes vides, éléments invalides | rejet ; traductions complètes | test:blog | automatique |
| Collisions | même slug/langue, route réservée ; même slug/autre langue | rejet / autorisation selon cas | test:blog, build | automatique |
| Tri et lecture | dates différentes/égales, Markdown | ordre stable et durée déterministe | test:blog | automatique |
| Pagination | 0, 1, 13, 14, 25, 26 articles | 1+12 puis 12 puis 1 ; aucune page/1 | test:blog + build fixtures | automatique |
| Hero | index page 1, page 2, catégories | dernier article, seulement index page 1 | contrôle HTML fixtures | automatique |
| Catégories | article multicatégories, listes paginées | navigation SSG sans mélange de langues | contrôle HTML fixtures | automatique |
| Article | Markdown FR/EN/IT | intro, keyPoints, corps, CTA, autre article, partage, soutien | contrôle HTML fixtures | automatique + humaine |
| SEO | index, article, catégorie, page 2, vide | metadata sources, canonical exact, lang, alternates appropriés | check:dist + contrôle blog | automatique |
| Sitemap | toutes routes produites | canonical présents sans doublons | check:dist + contrôle blog | automatique |
| Langue | toute page blog | trois index dans header desktop/mobile | contrôle HTML blog | automatique + humaine |
| Breadcrumb | article à trois niveaux et usages existants | visible/JSON-LD cohérents, pas de régression | test:breadcrumb + contrôle blog | automatique |
| Shell | institutionnel/application existants | liens blog internes, contrats existants conservés | npm run check | automatique |
| États vides | corpus normal vide, langue sans article | pas de hero/carte/pagination factice | contrôle HTML blog | automatique + humaine |
| UI/usage | FR/EN/IT, desktop/mobile, clavier, texte agrandi | UI-CONTRACT et CDC §37 | recette décrite après REVIEW | humaine obligatoire |

## IMPLEMENT — résultat technique

Moteur complet implémenté sur la branche et le HEAD de départ, sans nouvelle
dépendance ni modification du lockfile. Aucun article historique migré. Aucun
article fictif ajouté au corpus éditorial. L'ajout d'un Markdown valide suffit
à générer une page ; les preuves utilisent un corpus distinct et reproductible.

Les fichiers principaux sont `src/content.config.ts`, `src/lib/blog*.ts`,
`src/pages/[lang]/blog/[...path].astro`, les quatre composants `src/components/blog/`
et `src/styles/blog.css`. Le breadcrumb est étendu avec des ancêtres facultatifs ;
SiteLayout sépare navigation linguistique et alternates SEO. Le shell, les
catalogues, le sitemap et Apache sont adaptés strictement à l'internalisation.

| Critère | Contrôle exécuté sur l'état final | Résultat | Limite |
|---|---|---|---|
| Modèle et corpus | `npm run test:blog`, inclus dans `check:data` | code 0 ; 31 frontmatters invalides rejetés, YAML/date brute, catégories localisées, collisions, tri, lecture et limites de pagination vérifiés | qualité éditoriale non évaluée |
| Rejet au vrai build | `npm run test:blog:fixtures` | code global 0 ; les deux sous-builds invalides échouent comme attendu sur date impossible et collision de slugs | ne simule pas toutes les erreurs éditoriales |
| Rendu complet | même commande, build final des fixtures | code 0 ; 26 FR, 14 EN, 1 IT ; 87 routes blog contrôlées sur 224 pages | contenu de recette uniquement |
| Articles et assets | contrôles HTML fixtures | synthèse, intro/corps, image locale réellement générée, CTA, autre article de même langue, URL de partage et soutien vérifiés | copie refusée par un navigateur : fallback à recetter humainement |
| Routing/SEO | contrôles HTML fixtures + `npm run check` | canonical avec slash, destinations des liens, catégories, 13/12, page/1 absente, alternates limités aux index, JSON-LD et sitemap corrects ; mutations erronées rejetées | pas un audit SEO exhaustif |
| Build éditorial/états vides | `npm run check` | code 0 ; 176 routes dont 39 blog ; corpus blog vide ; 171 URL sitemap | logs Astro de collection vide attendus |
| Non-régression | `npm run check` | types : 0 erreur, 0 warning, 6 hints dans fichiers existants inchangés ; 33 fiches et 14 cas invalides ; 174 metadata et 72 mutations ; polices ; 24 breadcrumbs institutionnels et 9 mutations ; recherche FR/EN/IT réussie | les hints existants ne sont pas corrigés hors périmètre |
| Apache | revue du diff et contrôles structurels de `test:blog` | réécritures internes Jekyll retirées, redirections historiques conservées, garde THE_REQUEST sur normalisation | HTTP Apache/LWS non exécuté localement |
| UI navigateur | inspection par l'agent à 1280 puis 390 px | copie : message de succès ; sélecteur FR article → index EN ; menu mobile, Escape, retour focus ; aucun débordement horizontal observé sur index/article mobile | ce n'est pas la validation humaine du CDC |
| Diff | `git diff --check` avec configuration CRLF normale du dépôt | code 0 | pas une preuve fonctionnelle |

Journaux locaux ignorés : `.blog-test/check-final.log`,
`.blog-test/fixtures-final.log`, `.blog-test/build.log`,
`.blog-test/invalid-date.log`, `.blog-test/duplicate.log`.

## REVIEW — revue finale

Base : HEAD `a4f9da796cf76185b6406cb50ac2b4bd7bf4229b`, diff complet du working tree
et tous les nouveaux fichiers listés ci-dessous. Index Git vide. Aucun fichier
inattendu ni changement hors périmètre identifié.

Revue séparée après implémentation : contrats de données, identité des fichiers,
routes, catégories, offsets de pagination, lien de rebond aux limites, rendu
Markdown, échappement du JSON-LD, i18n, partage, alternates/canonical, sitemap,
isolation des fixtures, API rétrocompatible du breadcrumb et shell existant.
Confrontation aux règles UI-01 à UI-14, UI-17 à UI-20 et UI-24 à UI-28 pour les
éléments touchés ; les jugements visuels et d'usage restent à la recette humaine.

Corrections bornées issues de la revue, sans changement des attentes produit :

1. Protection des redirections Apache par `THE_REQUEST` pour éviter qu'une
   résolution interne Astro vers index.html reparte en redirection.
2. Utilisation de `render()` Astro sur les fragments introduction/corps pour
   résoudre correctement les images Markdown locales, avec fixture et preuve.
3. Correction de sélecteurs des contrôles HTML : prise en compte des attributs
   générés Astro, portée header/footer pour les liens externes, distinction
   entre ancre de navigation et balise canonical. Les exigences produit restent
   inchangées ; le `rel="prev"` de pagination et les canonical absolus sont requis.

Les preuves périmées ont été relancées. La dernière exécution de
`npm run test:blog:fixtures` et celle de `npm run check` ont toutes deux terminé
avec le code 0. Aucun défaut actionnable restant identifié dans le périmètre
technique revu. La revue ne prétend pas exclure tout risque d'usage ou d'hébergement.

**REVIEW réussie techniquement — recette humaine requise avant CLOSE-WORK.**

## Attente de validation humaine et clôture documentaire

Le CDC §37 et `docs/prompts/REVIEW-FEATURE.md` imposent l'arrêt avant CLOSE-WORK
tant que la preuve humaine est absente. Aucun nouvel accord procédural n'est
demandé. La procédure exacte et les résultats attendus figurent dans
`docs/BLOG.md`, section « Recette humaine obligatoire avant CLOSE-WORK ».

Le serveur Astro de recette est laissé en arrière-plan sur
`http://localhost:4321`, avec `LFT_BLOG_FIXTURES=1`. `dist` reste le dernier build
éditorial vérifié ; les fixtures et leur sortie restent dans `.blog-test/`.

Documents de clôture identifiés, à traiter après recette réussie :

- `PASSATION.md` : architecture (§3), i18n/SEO/sitemap (§6–7) et contrôles (§13)
  doivent refléter le moteur natif, ses relations linguistiques et ses preuves.
- `README.md` : sa déclaration « blog séparé » devient obsolète.
- `docs/prompts/START-FEATURE.md` : référence spécialisée au blog séparé à adapter.
- `docs/BACKLOG.md` : lecture et confrontation obligatoires à l'entrée de
  CLOSE-WORK ; pas consulté ni modifié prématurément pour ce nouveau besoin.
- AGENTS, UI-CONTRACT et les autres protocoles lus : aucune modification
  technique de leur gouvernance nécessaire ; références à recontrôler en clôture.
- `docs/BLOG.md` créé pour documenter le modèle et la recette ; ce rapport porte
  les preuves temporaires sans transformer PASSATION en historique de chantier.

Limites : recette humaine desktop/mobile/texte agrandi/clavier et qualité des
libellés FR/EN/IT non validées par une personne ; hébergement Apache et liens
externes non testés en production ; migration historique délibérément absente.

## État Git final et liste exacte des fichiers non commités

Branche `feature/blog`, HEAD inchangé ; `main` et référence locale `origin/main`
inchangés et identiques au HEAD. Aucun fetch, commit, push, merge, rebase,
suppression de branche ou déploiement. 35 fichiers non commités, aucun indexé.

Modifiés (15) :

```text
.gitignore
astro.config.mjs
package.json
public/.htaccess
scripts/check-breadcrumb.mjs
scripts/check-dist.mjs
scripts/check-metadata.mjs
src/components/SiteBreadcrumb.astro
src/components/SiteFooter.astro
src/components/SiteHeader.astro
src/i18n/locales/en/common.json
src/i18n/locales/fr/common.json
src/i18n/locales/it/common.json
src/layouts/BaseLayout.astro
src/layouts/SiteLayout.astro
```

Créés (20) :

```text
docs/BLOG-CYCLE.md
docs/BLOG.md
scripts/blog/check-dist.mjs
scripts/blog/check-fixtures.mjs
scripts/blog/check-html.mjs
scripts/blog/check-model.mjs
scripts/blog/check-source.mjs
scripts/blog/expected.mjs
scripts/blog/prepare-fixtures.mjs
src/components/blog/BlogArticle.astro
src/components/blog/BlogCard.astro
src/components/blog/BlogIndex.astro
src/components/blog/BlogSupport.astro
src/content.config.ts
src/content/blog/.gitkeep
src/lib/blog-model.ts
src/lib/blog-source.ts
src/lib/blog.ts
src/pages/[lang]/blog/[...path].astro
src/styles/blog.css
```

Les artefacts générés ignorés (`dist`, `.astro`, `.blog-test`) ne font pas partie
des fichiers à committer. Aucun article fictif n'est présent dans le corpus réel.

**CLOSE WORK : EN ATTENTE HUMAINE**

## Reprise corrective UI — 28 septembre 2026

### Autorisation, sources et état de reprise

Reprise directe en IMPLEMENT, sans nouveau START-FEATURE, autorisée par le
message utilisateur et bornée par le retour de recette
`C:/Users/arnau/Desktop/CADRAGE-CORRECTIF-UI-BLOG-LFT.md`, lu intégralement avant
modification. Le CDC initial reste applicable. Le retour humain confirme
l'intégration fonctionnelle et demande une correction de composition ; il ne
vaut pas validation visuelle de l'interface corrigée depuis.

AGENTS, PASSATION, UI-CONTRACT, IMPLEMENT-FEATURE, REVIEW-FEATURE, CLOSE-WORK,
le présent rapport et BLOG.md ont été relus. Pas de routage vers une autre
documentation spécialisée nécessaire ni de consultation du backlog avant clôture.

Working tree de reprise conforme à la liste exacte des 35 fichiers ci-dessus,
index vide, branche `feature/blog`. HEAD, main et référence locale origin/main
toujours `a4f9da796cf76185b6406cb50ac2b4bd7bf4229b`. Aucune actualisation du
distant. Instantané local ignoré `.blog-test/ui-before.json` pour comparer la
passe au chantier déjà ouvert, y compris ses fichiers nouveaux non suivis.
Aucune contradiction de périmètre identifiée.

### Implémentation et décisions ordinaires

- Hero devenue section pleine largeur du shell, contenu à largeur de lecture,
  titre h1 éditorial et CTA « Lire l’article en entier ». Introduction générique
  supprimée du rendu, métadonnées SEO conservées.
- Corpus introduit par Articles et un select natif localisé ; options vers les
  routes existantes, catégorie courante sélectionnée, liens de secours noscript.
- Grilles à trois colonnes, deux à 64 rem et moins, une à 44 rem et moins.
  Cartes avec une seule ancre nommée par leur titre, flèche permanente, résumé
  puis date/durée. Focus global conservé, sans dépendance au hover.
- Pagination numérique visible avec noms accessibles complets et état courant
  explicite ; précédent/suivant abrégés visuellement, destinations inchangées.
- Section de soutien navy et trois cartes claires avec titre, explication et
  action secondaire. Textes repris exactement des catalogues institutionnels
  (mission homepage, mentions légales, introduction comité), sans nouvel
  engagement. Même composant sur les articles, dont la composition reste intacte.
- Styles natifs et tokens existants ; aucun package, framework, animation ou
  changement de données, routes ou mécanismes SEO.

Neuf fichiers de code/tests modifiés par rapport à la reprise :

```text
src/components/blog/BlogCard.astro
src/components/blog/BlogIndex.astro
src/components/blog/BlogSupport.astro
src/styles/blog.css
src/i18n/locales/en/common.json
src/i18n/locales/fr/common.json
src/i18n/locales/it/common.json
scripts/blog/check-html.mjs
scripts/blog/check-fixtures.mjs
```

Deux documents existants du chantier mis à jour : `docs/BLOG.md` pour la recette
ciblée et ce rapport. Tous les autres fichiers de l'instantané sont inchangés,
notamment BlogArticle, modèle, collection, routes, layouts, header et footer.

### Matrice de preuves du correctif

| Critère | Contrôle / observation | Résultat | Limite restante |
|---|---|---|---|
| Hero et suppression intro | HTML construit et capture desktop/mobile | h1 unique, ordre attendu, hero seulement index page 1 ; metadata préservées | appréciation humaine de la hiérarchie |
| Grille et cartes | navigateur à 1440, 900, 390 px, puis 320 px ; assertions HTML | 3/2/1 colonnes, aucun débordement horizontal détecté ; une ancre nommée, titre avant date | titres éditoriaux réels futurs et confort de lecture |
| Catégories | valeurs/options/selection contrôlées en FR/EN/IT ; navigation FR Formation/Sécurité ; flèche bas + Entrée en IT | routes existantes correctes, catégorie vide propre, select clavier opérant | recette humaine du contrôle natif selon navigateur |
| Pagination | assertions libellés accessibles et chiffres ; clic page 2 FR | 12 cartes sans hero, courant Page 2, destinations inchangées | jugement d'usage humain |
| Soutien | trois cartes, titres/actions/textes institutionnels contrôlés ; captures et article FR | cartes desktop et empilement mobile, destinations conservées | appréciation éditoriale humaine |
| Clavier/langues | Tab du select vers carte EN, Entrée, menu mobile puis langue IT ; langue desktop vers FR | carte annoncée par titre ; focus visible bleu 3 px ; navigation article puis index cible correcte | parcours humain complet et technologies d'assistance |
| Zoom 200 % | tentative du raccourci dans navigateur intégré | pas de changement mesurable du zoom ; aucune preuve de zoom revendiquée | contrôle humain obligatoire à 200 % |
| Non-régression moteur/shell | comparaison instantané + test:blog:fixtures + npm run check | sources moteur/shell inchangées, toutes preuves ci-dessous réussies | Apache réel hors preuve locale |

### Contrôles et REVIEW

`npm run test:blog:fixtures` : code 0. Deux builds invalides rejetés (date YAML
impossible, collision de slugs), puis 224 pages générées avec 87 routes blog
contrôlées. Corpus isolé : 26 FR, 14 EN, 1 IT. Les mutations supplémentaires
sans select nommé, avec destination de catégorie erronée, sans nom accessible
de page et sans carte institutionnelle sont rejetées. Les mutations existantes
de hero, tri, JSON-LD et rebond restent rejetées.

`npm run check` : code 0, sur le corpus réel vide. Types : 0 erreur, 0 warning,
6 hints préexistants hors périmètre. 31 frontmatters invalides rejetés ; modèle,
catégories, langues, keyPoints, collisions, tri, lecture et pagination 13/12
vérifiés. Build frais : 176 pages, dont 39 routes blog vides ; 171 URL canoniques
vérifiées au sitemap. Contrôles metadata, breadcrumb, fontes, shell, données et
calibration recherche réussis. L'avertissement Astro de collection vide est
attendu puisque le corpus éditorial est volontairement vide.

Journaux locaux ignorés : `.blog-test/ui-fixtures.log`, `.blog-test/ui-check.log`.
Capture pleine page : `.blog-test/ui-desktop.png`. Les builds se sont terminés
avant l'ouverture du serveur de recette. `git diff --check` : code 0.

Revue du diff de reprise confrontée aux sections 4–22 du correctif et aux règles
UI-02/03/05–18/24–28. Les attentes des tests ont évolué uniquement pour les
présentations explicitement remplacées ; les contrats fonctionnels et leurs
preuves sont conservés. Aucun défaut actionnable restant identifié dans le
périmètre technique, aucune modification parasite ni dépendance ajoutée.

**REVIEW corrective réussie techniquement — recette humaine UI requise.**

### Point d'arrêt et Git final

La validation visuelle, cognitive et d'usage de cette nouvelle composition,
notamment le zoom réel à 200 %, reste requise par le correctif §21 et le
UI-CONTRACT. REVIEW-FEATURE §5 impose l'arrêt avant CLOSE-WORK lorsque cette
validation n'est pas réalisée. La procédure courte figure dans BLOG.md,
section « Recette ciblée après le correctif UI du 28 septembre 2026 ».

Serveur Astro de fixtures laissé en arrière-plan à `http://localhost:4321`.
Les contenus de recette restent isolés ; `dist` reste le build éditorial vérifié.
La clôture documentaire (PASSATION, README, référence START-FEATURE, confrontation
BACKLOG) reste identifiée comme au premier cycle et sera faite après recette
réussie ; aucune clôture finale n'est revendiquée ici.

Branche et HEAD inchangés, index vide ; exactement les mêmes 35 fichiers non
commités que la liste complète ci-dessus (15 modifiés suivis, 20 nouveaux).
Aucun commit, push, merge, rebase, suppression de branche ou déploiement.

**CLOSE WORK : EN ATTENTE DE RECETTE HUMAINE DU CORRECTIF UI**

## Correctif du template article — reprise après recette humaine

Autorisation : demande utilisateur limitée aux pages articles, sans CLOSE-WORK.
Reprise sur feature/blog, HEAD et origin/main inchangés à
`a4f9da796cf76185b6406cb50ac2b4bd7bf4229b`, index vide. Les 35 fichiers du chantier
et cinq articles ajoutés humainement sont présents. Ces derniers sont conservés
à l'identique. Instantané local de reprise : `.blog-test/article-before.json`.
AGENTS, PASSATION et protocoles IMPLEMENT/REVIEW relus ; UI-CONTRACT applicable
lu dans ce cycle et conservé. Aucun START, aucune opération Git sensible.

### Implémentation

- Composition article entière plafonnée à 56,25 rem, soit 900 px au réglage normal.
  Largeur fluide du conteneur et marges responsive conservées ; hero/index inchangés.
- Catégories supprimées du template article uniquement, modèle et filtres conservés.
- Fin de Markdown suivie de « Pour aller plus loin » et exactement deux actions.
  « Lire un autre article » conserve la destination du rebond calculé par le moteur,
  sans afficher son titre ; repli existant vers index si seul article dans sa langue.
- « Partager cet article » copie la canonical via Clipboard API. Message localisé
  discret persistant, role=status, aria-atomic et association au bouton ; focus
  conservé. Échec annoncé avec instruction de copie de la barre d'adresse.
- Plus de CTA ressources à cet endroit, ni champ URL, label ou titre séparé de partage,
  conformément à la structure explicitement demandée. Aucune dépendance ajoutée.

Fichiers modifiés par cette passe (tous préexistants dans le working tree) :

```text
src/components/blog/BlogArticle.astro
src/styles/blog.css
src/i18n/locales/fr/common.json
src/i18n/locales/en/common.json
src/i18n/locales/it/common.json
scripts/blog/check-html.mjs
scripts/blog/check-fixtures.mjs
docs/BLOG.md
docs/BLOG-CYCLE.md
```

### Preuves et REVIEW

| Critère | Contrôle / observation | Résultat | Limite |
|---|---|---|---|
| Largeur et responsive | navigateur article réel phishing, 1440 et 390 px | composition 900 px desktop ; aucun débordement ; actions de 288 px alignées desktop puis empilées mobile | confort humain et zoom 200 % à valider |
| Catégories absentes, deux actions, ordre | HTML FR/EN/IT et mutations | assertions réussies ; catégories réintroduites et action supplémentaire rejetées | contenu Markdown humain non réécrit |
| Rebond | destinations exactes fixtures + clic navigateur réel | mécanisme préservé, label sans titre cible, repli un seul article conservé | appréciation humaine |
| Partage | exécution du vrai gestionnaire avec clipboard contrôlé | URL canonique copiée deux fois ; refus et API absente donnent le message d'erreur ; mutations URL/annonce rejetées | mocks ne remplacent pas le presse-papiers réel |
| Clavier et retour | Entrée sur le bouton dans navigateur | message succès affiché, focus conservé avec contour 3 px | collage effectif et annonce lecteur d'écran à vérifier humainement |
| Moteur et index | comparaison de l'instantané + fixtures | sources moteur, index, catégories, routes, shell et corpus humain inchangés | aucune recette navigation déclarée terminée |

`npm run test:blog:fixtures` final : code 0, 87 routes blog, deux builds négatifs,
mutations existantes et nouvelles, gestionnaire de partage succès/refus/API absente.
Un premier passage a rejeté l'ancien contrat de champ URL ; les assertions ont été
remplacées conformément à la nouvelle décision humaine, pas supprimées pour obtenir
un résultat vert. Les tests de catégories du moteur et des index restent présents.

`npm run check` : code 1, à check:blog, pour le lien éditorial suivant :
`src/content/blog/la-passphrase-comme-securite-absolue.md:75` cible
`/fr/blog/pourquoi-nous-continuons-a-noter-nos-mots-de-passe-sur-des-papiers/`,
absent du corpus. Le défaut est présent dans l'instantané avant cette passe.
Aucune modification du contenu ni affaiblissement du contrôle des destinations.
Il faut fournir l'article cible ou corriger ce lien éditorial avant de retrouver
un contrôle global vert ; aucun de ces arbitrages éditoriaux n'est effectué ici.

Étapes réussies avant cet échec : typage (0 erreur, 0 warning, 6 hints préexistants),
validation des cinq articles et 31 frontmatters invalides, build frais de 181 pages,
176 URL au sitemap, metadata, fontes et breadcrumb. `npm run test:search` exécuté
séparément ensuite : code 0. `git diff --check` : code 0.
Journaux : `.blog-test/article-fixtures.log`, `article-check.log`, `article-search.log`.
Capture : `.blog-test/article-actions.png`.

REVIEW : aucun défaut imputable au correctif restant identifié ; périmètre article
respecté. Résultat global non validé tant que le lien de corpus ci-dessus reste
invalide. Pas de CLOSE-WORK, conformément à la demande ; recette/navigation à venir.
Serveur dev laissé sur le corpus réel à http://localhost:4321.

Git final : 40 fichiers non commités, aucun indexé. Liste complète : les 35 fichiers
énumérés au premier cycle, plus les cinq fichiers éditoriaux ajoutés humainement :

```text
src/content/blog/comment-reconnaitre-un-email-de-phishing-en-30-secondes.md
src/content/blog/la-formation-pour-tous-rejoint-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-rejoint-le-perimetre-ess.md
src/content/blog/la-passphrase-comme-securite-absolue.md
src/content/blog/tiktok-est-plus-simple-qu-un-envoi-de-mail.md
```

Aucun commit, push, merge, rebase ou déploiement.

## Lot navigation et collection — seconde correction de recette

Reprise directe IMPLEMENT sur feature/blog et le HEAD inchangé
`a4f9da796cf76185b6406cb50ac2b4bd7bf4229b`, index vide, mêmes 40 fichiers non commités.
Autorisation : dernier message utilisateur, remplaçant explicitement le contrat
13/12 et la règle sans hero des catégories. Sources de gouvernance et UI-CONTRACT
lus dans ce cycle ; AGENTS et état courant du rapport recontrôlés. Aucun START.
Instantané de reprise ignoré : `.blog-test/index-before.json`.

### Résultat et périmètre

La pagination porte désormais sur neuf articles de la collection, sans retrait
lié à la hero. Celle-ci est fournie séparément depuis le dernier article de la
langue, sur toutes les pages 1, y compris catégorie vide. Pas de hero en pages
suivantes. Un article mis en avant peut également apparaître dans la collection :
les neuf places et les totaux filtrés ne dépendent jamais de la hero.

Le titre devient « Un peu de lecture », « Something to read », « Un po’ di lettura ».
L'option globale devient « Parcourir les catégories d’articles », « Browse article
categories », « Esplora le categorie degli articoli ». La sélection d'une catégorie
continue à afficher son nom localisé. L'état vide dépend des cartes, et non de la
présence de la hero. Son lien ressources reste secondaire lorsqu'une hero existe.

Fichiers de cette passe :

```text
src/lib/blog-model.ts
src/pages/[lang]/blog/[...path].astro
src/components/blog/BlogIndex.astro
src/i18n/locales/fr/common.json
src/i18n/locales/en/common.json
src/i18n/locales/it/common.json
scripts/blog/check-model.mjs
scripts/blog/expected.mjs
scripts/blog/check-html.mjs
scripts/blog/check-fixtures.mjs
docs/BLOG.md
docs/BLOG-CYCLE.md
```

Template article, corpus réel, schéma frontmatter, taxonomie, CSS responsive,
header/footer, soutien, breadcrumb et intégrations SEO/sitemap inchangés. La route
Astro existante reçoit uniquement la hero globale pour ses listes de catégories ;
les formes d'URL ne changent pas. Aucune dépendance ajoutée.

### Preuves et REVIEW

| Critère | Contrôle | Résultat | Limite |
|---|---|---|---|
| Lots de 9 | modèle : 0, 1, 7, 9, 10, 18, 19, 26 | tailles, nombre de pages, unicité et ordre corrects | contenu éditorial non évalué |
| Filtrage indépendant | modèle avec hero hors corpus filtré et HTML FR/EN/IT | hero globale conservée, vide compris, aucune place consommée | appréciation humaine |
| Rendu stable | comparaison exacte du HTML hero index/Formation/Sécurité ; mutations | identité et rejet hero retirée ; grille limitée à 9 et carte retirée rejetée | stabilité visuelle à confirmer humainement |
| Navigation réelle | navigateur desktop 1440 px, Réflexion puis page 2 puis Sécurité | 9 cartes/3 colonnes ; hero 26 avec première carte 25 ; page 2 de Réflexion 4 cartes sans hero ; Sécurité vide avec hero 26 | mobile/clavier/zoom de ce lot à vérifier |
| Libellés | HTML comparé aux catalogues FR/EN/IT | titre et option globale localisés, sélection correcte | confort du libellé long sur mobile |

`npm run test:blog` : code 0, 31 frontmatters invalides rejetés, corpus de 5 articles
valide, collisions/tri/lecture et nouvelle pagination vérifiés.
`npm run test:blog:fixtures` : code 0, 87 routes blog, builds négatifs et mutations,
y compris contrôles article/partage conservés. Après les dernières assertions HTML,
contrôle ciblé `checkBlogDist('.blog-test/dist', '.blog-test/content')` : code 0.

`npm run check` : code 1 pour le même lien éditorial préexistant non résolu dans
`src/content/blog/la-passphrase-comme-securite-absolue.md:75`, vers
`/fr/blog/pourquoi-nous-continuons-a-noter-nos-mots-de-passe-sur-des-papiers/`.
Le test n'est pas affaibli et le contenu n'est pas modifié. Typage, données, build,
SEO/sitemap, metadata, fontes et breadcrumb ont réussi avant ce contrôle de lien.
Journaux : `.blog-test/index-fixtures.log`, `.blog-test/index-check.log`.

REVIEW : diff confronté au nouveau contrat produit, attentes 13/12 remplacées
explicitement et preuves de non-régression conservées. Aucun défaut imputable à
ce lot identifié. Validation globale toujours bloquée par le lien éditorial connu.
Le navigateur intégré a cessé de répondre pendant le contrôle mobile italien ;
aucune validation mobile multilingue ni zoom 200 % n'est revendiquée pour ce lot.
La tentative de réinitialiser la taille du navigateur a également expiré.

Recette humaine restante : index FR/EN/IT sur desktop/mobile et à 200 %, lisibilité
des nouveaux libellés, sélection et pagination au clavier avec focus visible ;
hero identique avant/après filtre, absence en page 2, neuf cartes maximum.
Serveur de recette remis sur le corpus réel à la fin ; les fixtures restent isolées.

CLOSE-WORK non lancé conformément à la demande. Aucun commit, push, merge, rebase,
suppression de branche ou déploiement. Les 40 fichiers non commités restent ceux
énumérés dans les sections précédentes ; aucun fichier éditorial modifié.

## Correction bornée du feedback de partage

Le bouton affiche la confirmation localisée pendant trois secondes puis retrouve
son libellé initial. Deux spans superposés réservent dès le départ l'espace naturel
des deux textes, sans hauteur fixe ni changement de flux. Le nom accessible du
bouton suit le libellé visible ; role=status reste annoncé mais masqué visuellement
et positionné hors flux. Copie canonique et traitement des erreurs conservés.

Fichiers : BlogArticle.astro, blog.css, check-html.mjs, check-fixtures.mjs,
BLOG.md et présent rapport. Aucun autre comportement de blog modifié.
Tests fixtures : code 0 (FR/EN/IT, succès/refus/API absente, clics répétés,
un seul timer et retour du libellé après 3000 ms). Mesures navigateur sur article
FR réel : hauteur bouton 51,59375 px identique avant/après ; position absolue de
la section de soutien 2977,15625 px desktop et 4769,3125 px mobile 390 px, inchangée
au clic dans chaque configuration. Retour automatique du libellé constaté.
`npm run check` : même échec connu sur le lien éditorial vers l'article absent
pourquoi-nous-continuons-a-noter-nos-mots-de-passe-sur-des-papiers ; aucun test
contourné. Journaux share-feedback.log et share-feedback-check.log dans .blog-test.
Revue ciblée : aucun défaut restant identifié ; annonce effective au lecteur
 d'écran reste une vérification humaine. Aucun CLOSE-WORK ni opération Git sensible.


## Extraction institutionnelle de la section de soutien — 29 septembre 2026

Décision architecturale et autorisation d'IMPLEMENT explicites de l'utilisateur.
Reprise sur feature/blog, HEAD et origin/main local identiques à
`a4f9da796cf76185b6406cb50ac2b4bd7bf4229b`, index vide. Working tree du chantier
conservé, dont le corpus enrichi manuellement (19 Markdown et 4 images).
Pas de START ni de CLOSE-WORK ; la recette globale reste ouverte.

### Résultat et périmètre

BlogSupport est déplacé dans src/components/SiteSupport.astro et injecté par
SiteLayout après le slot et avant SiteFooter. Les insertions des deux templates
BlogIndex/BlogArticle sont retirées. Les styles migrent à l'identique dans
site-support.css et les quatre libellés dans common.siteSupport, FR/EN/IT.
Aucune seconde implémentation. Le markup est identique après normalisation du
préfixe de classes/identifiants. Aucun changement au header/footer, AppLayout,
corpus, routes, modèle, pagination, taxonomie ou métadonnées dans cette passe.
Les empreintes de tous les fichiers présents à la reprise ont été comparées.

Invariant documenté dans PASSATION §8, UI-CONTRACT UI-01 et BLOG.md.
Le contrôle check:site-shell rejoint check:dist, donc npm run check.

### Matrice de preuves et REVIEW

| Critère | Contrôle / observation | Résultat | Limite |
|---|---|---|---|
| Une occurrence institutionnelle, après contenu et avant footer | HTML complet du build réel | 87 pages, dont 60 routes blog, une section et trois actions chacune | jugement visuel humain |
| Absence applicative | HTML complet : ressources, exploration, résultats, 99 fiches et 404 | 109 pages sans section | pas d'audit applicatif général |
| FR/EN/IT et contenu préservé | textes, destinations et relations ARIA comparés aux catalogues | réussi sur toutes les pages | lecture assistée humaine |
| Détection de régressions | retrait, duplication, mauvais placement, contamination app, mauvaise langue | 5 mutations rejetées | contrôle structurel |
| Blog et cas limites | npm run test:blog:fixtures | code 0, 87 routes blog, builds invalides et mutations rejetés, partage conservé | corpus technique isolé |
| Shell avec fixtures | node scripts/check-site-shell.mjs .blog-test/dist | code 0 : 114 pages institutionnelles, 109 applicatives | même limite visuelle |
| Non-régression globale | npm run check sur build frais réel | code 0 : typage, données, build, SEO/sitemap, métadonnées, fontes, breadcrumb, shell, blog et recherche | indications Astro préexistantes, aucune erreur |
| Responsive représentatif | navigateur : /fr/ à 1440, /en/about à 900, /it/contatto à 390 px | 3/2/1 colonnes, aucun débordement horizontal ; capture desktop examinée | zoom 200 % et confort d'usage humains |
| Shell applicatif en navigateur | /fr/ressources et /en/explore | AppNavbar présente, zéro section de soutien | contrôle de présence |

Les assertions indépendantes couvrent aussi les accueils, les index blog et les
pages À propos FR/EN/IT, ainsi que ressources/exploration/résultats dans les trois
langues. Les articles et pages de catégories/pagination sont inclus dans le
parcours exhaustif du HTML. Le lien éditorial anciennement bloquant est maintenant
résolu par les ajouts de l'utilisateur ; aucun contenu éditorial corrigé par l'agent.
Journaux : .blog-test/site-support-check.log et site-support-fixtures.log.

REVIEW indépendante de l'implémentation : périmètre, imports, ordre de rendu,
séparation des shells, migration CSS/i18n, conservation du markup et attentes des
preuves examinés. Aucun défaut actionnable imputable à cette passe identifié.
Les anciennes assertions blog sont conservées, seul le préfixe du composant change.
Aucune dépendance ajoutée. git diff --check réussi, index vide.

Recette humaine restante : sur /fr/, /en/about et /it/contatto, contrôler le
raccord contenu/section/footer, les trois actions au clavier avec focus visible,
et la lisibilité à 200 % et sur mobile. La validation visuelle globale et au
lecteur d'écran n'est pas revendiquée. Serveur de recette sur corpus réel.
Aucune opération Git sensible, aucun CLOSE-WORK.

### État Git final non commité (62 fichiers)

La liste inclut les travaux antérieurs et les ajouts éditoriaux de l'utilisateur,
pas uniquement cette extraction.

```text
.gitignore
PASSATION.md
astro.config.mjs
docs/BLOG-CYCLE.md
docs/BLOG.md
docs/UI-CONTRACT.md
package.json
public/.htaccess
public/images/blog/lft-en.jpg
public/images/blog/lft-ess.jpg
public/images/blog/lft-fr.jpg
public/images/blog/lft-it.jpg
scripts/blog/check-dist.mjs
scripts/blog/check-fixtures.mjs
scripts/blog/check-html.mjs
scripts/blog/check-model.mjs
scripts/blog/check-source.mjs
scripts/blog/expected.mjs
scripts/blog/prepare-fixtures.mjs
scripts/check-breadcrumb.mjs
scripts/check-dist.mjs
scripts/check-metadata.mjs
scripts/check-site-shell.mjs
src/components/SiteBreadcrumb.astro
src/components/SiteFooter.astro
src/components/SiteHeader.astro
src/components/SiteSupport.astro
src/components/blog/BlogArticle.astro
src/components/blog/BlogCard.astro
src/components/blog/BlogIndex.astro
src/content.config.ts
src/content/blog/.gitkeep
src/content/blog/ce-que-les-ateliers-de-terrain-nous-ont-appris-sur-le-numerique-reel.md
src/content/blog/ce-que-mes-eleves-m-ont-appris-sur-la-fracture-numerique.md
src/content/blog/comite-pedagogique-la-formation-pour-tous.md
src/content/blog/comment-installer-une-application-sur-un-telephone-android.md
src/content/blog/comment-reconnaitre-un-email-de-phishing-en-30-secondes.md
src/content/blog/comment-utiliser-la-formation-pour-tous.md
src/content/blog/echec-posture-entrepreneuriale.md
src/content/blog/la-formation-devrait-aussi-rendre-a-la-societe.md
src/content/blog/la-formation-pour-tous-entra-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-joins-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-rejoint-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-rejoint-le-perimetre-ess.md
src/content/blog/la-passphrase-comme-securite-absolue.md
src/content/blog/les-mots-de-passe-compliques-sont-ils-vraiment-plus-securises.md
src/content/blog/pourquoi-la-formation-pour-tous-a-ete-creee.md
src/content/blog/pourquoi-nous-continuons-a-noter-nos-mots-de-passe-sur-des-papiers.md
src/content/blog/pourquoi-se-sent-on-encore-perdu-face-au-numerique.md
src/content/blog/tiktok-est-plus-simple-qu-un-envoi-de-mail.md
src/content/blog/un-coffre-fort-de-mots-de-passe-pour-reprendre-confiance.md
src/i18n/locales/en/common.json
src/i18n/locales/fr/common.json
src/i18n/locales/it/common.json
src/layouts/BaseLayout.astro
src/layouts/SiteLayout.astro
src/lib/blog-model.ts
src/lib/blog-source.ts
src/lib/blog.ts
src/pages/[lang]/blog/[...path].astro
src/styles/blog.css
src/styles/site-support.css
```


## Navigation institutionnelle — 29 septembre 2026

Le lot SiteSupport précédent est déclaré terminé et validé humainement.
Nouvelle correction de navigation explicitement autorisée ; reprise directe
IMPLEMENT sur feature/blog, HEAD/origin/main local a4f9da796cf76185b6406cb50ac2b4bd7bf4229b,
index vide et 62 fichiers non commités attendus. Aucun START ni CLOSE-WORK.

SiteHeader conserve les libellés et routes, dans l'ordre À propos, Comité
pédagogique, LFT-Lab, Contact, Blog, langues. Retrait du don desktop/mobile ;
deux séparateurs desktop identiques aria-hidden, bordure horizontale avant Blog
sur mobile. Les mécanismes de langue, focus, inert, Escape et overlay ne changent
pas. L'affichage horizontal débordait encore à 768 px pendant le contrôle : le
panneau mobile prend désormais le relais sous 64rem, sans compression du texte.
UI-CONTRACT UI-19/20 mis à jour selon la décision produit explicite.

Seule navigation.donationNewWindow est retirée des catalogues FR/EN/IT : recherche
exhaustive dans src, aucun consommateur avant suppression (clé déjà inutilisée).
navigation.donation reste consommée par SiteSupport.astro:19 et SiteFooter.astro:151.
Aucun autre libellé changé. Les empreintes comparées à la reprise prouvent
l'absence de changement dans ces composants, le shell applicatif, les pages,
le corpus, les routes et le moteur blog.

| Critère | Preuve | Résultat | Limite |
|---|---|---|---|
| Ordre, libellés et destinations des deux menus FR/EN/IT | check:site-shell sur tout le build | 87 pages institutionnelles ; attentes exactes | jugement visuel |
| Don absent du header, traductions partagées préservées | HTML, recherche des références et empreintes | aucune entrée don desktop/mobile ; soutien/footer inchangés | intégration externe non sollicitée |
| Deux séparateurs purement visuels | contrôle emplacement Contact/Blog/langue et aria-hidden | réussi ; retrait de séparateur rejeté | lecture assistée humaine |
| Responsive | navigateur FR/EN/IT à 1024/768/390 px | aucun débordement, bascule desktop/panneau cohérente | zoom réel 200 % restant |
| Clavier | Tab FR, Shift+Tab/Tab IT, Escape | focus bleu 3px, confinement et retour au déclencheur ; captures desktop/mobile examinées | expérience au lecteur d'écran |
| Non-régression | npm run check après correction responsive | résultat consigné ci-dessous | ne remplace pas la recette humaine |

REVIEW : diff de cette passe comparé à la sauvegarde initiale ; scope vérifié par
empreintes. Tests du shell étendus sans affaiblir les attentes précédentes ;
mutations supplémentaires : lien de don réintroduit, séparateur retiré et mauvaise
destination Blog. Aucun défaut restant identifié après correction responsive.
Aucune dépendance, aucune opération Git sensible. Même liste de 62 fichiers non
commités que le lot précédent ; cette passe en modifie seulement sept :
SiteHeader.astro, les trois common.json, check-site-shell.mjs, UI-CONTRACT.md et
le présent rapport. Journaux nav-check.log et nav-check-final.log dans .blog-test.

Recette humaine restante : sur les accueils FR/EN/IT, valider la perception des
trois groupes et leur confort à 200 % ; vérifier au lecteur d'écran que les
séparateurs restent silencieux. Recette globale toujours ouverte.

Validation finale : npm run check, code 0 sur build frais après correction du
seuil responsive (0 erreurs, 0 warnings, 6 hints Astro préexistants). Contrôle
shell : 87 pages institutionnelles, 109 applicatives, 8 mutations rejetées.
git diff --check : code 0 ; index toujours vide. REVIEW satisfaisante, prête
pour la suite de la recette humaine, sans CLOSE-WORK.


## CLOSE-WORK final — reprise après interruption

### Diagnostic et point de reprise

Diagnostic en lecture seule avant toute modification. Racine :
D:/dev_lab/07_lft/lft-online. Branche feature/blog ; HEAD, main et origin/main
local : a4f9da796cf76185b6406cb50ac2b4bd7bf4229b, point de départ du chantier.
Aucun commit propre à la branche, index vide, aucun conflit ; 65 fichiers
modifiés/non suivis attendus. Distant non interrogé.

La comparaison SHA-256 avec .blog-test/close-before.json, sauvegarde prise avant
le CLOSE-WORK interrompu, révèle exactement six fichiers documentaires modifiés :
PASSATION.md, README.md, docs/BACKLOG.md, docs/BLOG.md, docs/BLOG-CYCLE.md et
 docs/prompts/START-FEATURE.md. Aucun ajout ni retrait depuis cette sauvegarde ;
code, données, corpus, images, configuration et scripts inchangés. Aucun résidu
inattendu dans les fichiers à livrer. Fixtures, journaux et sauvegardes restent
isolés sous .blog-test, ignoré par Git ; rien n'a été supprimé.

| Étape du protocole | État laissé par l'interruption | Reprise effectuée |
|---|---|---|
| Conditions d'entrée | TERMINÉE : cadrage/exécution autorisés, REVIEW technique réussie, recette humaine terminée et validée | déclaration humaine confirmée, pas de nouvelle recette |
| 1. Base et état du chantier | TERMINÉE avant interruption | état actuel revérifié et empreintes comparées |
| 2. Backlog | TERMINÉE | reformulation déjà correcte conservée |
| 3. PASSATION et documents normatifs | PARTIELLEMENT TERMINÉE : corrections écrites, vérification finale des références non consignée | contrôle achevé, aucune nouvelle correction nécessaire |
| 4. Classement documentaire | PARTIELLEMENT TERMINÉE : décisions déjà appliquées, classement non récapitulé | tableau ci-dessous |
| 5. Rapport obligatoire | NON COMMENCÉE : introduction annonçant une clôture absente en fin de rapport | présente section ajoutée |
| 6–7. Transition et verdict | NON COMMENCÉE | clôture documentaire achevée, arrêt avant Git sensible |

Aucun fichier tronqué, composant incomplet, JSON/frontmatter invalide ou import
cassé identifié. L'unique incohérence de reprise était l'annonce d'un rapport de
clôture non encore rédigé. Le seul fichier modifié pendant cette reprise est
le présent rapport ; aucune étape documentaire terminée n'a été réécrite.

### État documentaire final

| Document | Classement et justification |
|---|---|
| PASSATION.md | Mis à jour avant interruption : blog natif Astro, collection Markdown/frontmatter, build/routes/sitemap principal, shell institutionnel ; commandes blog/shell et chemins des protocoles explicités |
| README.md | Mis à jour avant interruption : projet séparé remplacé par blog natif et lien vers BLOG.md |
| docs/BACKLOG.md | Mis à jour avant interruption : deux formulations du chantier déploiement remplacées par les vérifications restantes de résolution/redirections Astro sur Apache/LWS |
| docs/BLOG.md | Mis à jour avant interruption et confronté au code : corpus unique, frontmatter, 12 catégories, keyPoints, langues indépendantes, neuf cartes, hero stable, images Markdown, partage, index linguistiques, sitemap et SiteSupport partagé |
| docs/prompts/START-FEATURE.md | Mis à jour avant interruption : suppression du blog de la liste des intégrations externes ; protocole inchangé |
| AGENTS.md, CLAUDE.md, START-BACKLOG, IMPLEMENT-FEATURE, REVIEW-FEATURE, CLOSE-WORK | Vérifiés sans modification : routage, transitions et limites Git cohérents |
| docs/UI-CONTRACT.md | Vérifié sans nouvelle modification : invariants institutionnels et navigation déjà alignés sur les décisions validées |
| docs/BLOG-CYCLE.md | Historique identifié comme tel ; rapport final ajouté pendant cette reprise |

Aucun document bloqué par un arbitrage. Les six sujets indépendants du backlog
restent ouverts ; aucune entrée Blog terminée n'y est conservée comme historique.
Aucune section du backlog ne devient vide. Les occurrences historiques dans le
rapport de cycle restent explicitement historiques et ne constituent pas le
contrat durable.

### Preuves et REVIEW finale

- npm run check a réellement terminé avec code 0 après le dernier correctif de
  navigation, avant CLOSE-WORK : .blog-test/nav-check-final.log et sortie d'exécution
  conservées. Typage : 0 erreurs, 0 warnings, 6 hints préexistants ; build frais,
  données, SEO/sitemap, metadata, fontes, breadcrumb, blog, shell et recherche réussis.
- Aucun fichier technique ou éditorial n'est postérieur à ce contrôle ; les
  empreintes confirment leur identité depuis le début de CLOSE-WORK. Pas de nouveau
  build coûteux : les modifications suivantes sont uniquement documentaires.
- Preuves fixtures conservées : .blog-test/site-support-fixtures.log, code 0,
  87 routes blog, dates invalides/collisions et mutations rejetées. Les derniers
  contrôles de navigation sont inclus dans le check global final sur le corpus réel.
- Pendant cette reprise : 12 documents de contrat/gouvernance, 112 références
  de fichiers Markdown résolues, blocs de code fermés et absence de sections vides.
  Recherche des anciennes affirmations de blog séparé et décisions 13/12 dans les
  documents durables : aucune occurrence. Ancre UI-19 vérifiée dans UI-CONTRACT.
- Contrôle ciblé en mémoire : exemple Markdown de BLOG.md accepté par le parseur
  réel, douze IDs conformes au modèle, 19 articles du corpus valides et catalogues
  JSON FR/EN/IT valides, code 0. Aucun article ou fixture créé pour ce contrôle.
- git diff --check : code 0. Index vide, pas de conflit ni dépendance ajoutée.

REVIEW finale satisfaisante : les revues techniques des lots restent applicables
à un code inchangé ; cohérence du diff documentaire final avec le code et les
contrats supersédés vérifiée. Aucun défaut actionnable restant identifié dans le
périmètre. Validation humaine : réalisée et explicitement validée par l'utilisateur
pour l'ensemble du chantier. Les anciennes mentions d'attente dans l'historique
sont donc levées ; elles ne sont pas de nouvelles demandes de validation.

### Reliquats et limites

Aucun reliquat bloquant pour ce chantier. Le fonctionnement HTTP réel des
redirections, de la résolution statique et du statut 404 sur Apache/LWS reste à
vérifier dans docs/BACKLOG.md, « Documenter et vérifier le déploiement, les
intégrations externes et les textes légaux ». Contact et autres services externes
restent dans cette même entrée ; ils n'ont pas été testés ni modifiés ici.
La recette Blog ne constitue pas une certification globale RGAA/WCAG et ne clôt
pas le chantier indépendant de méthode de validation d'accessibilité du projet.
La migration historique n'a pas été lancée par l'agent ; les 19 articles réels et
les quatre images ajoutés par l'utilisateur ont été préservés.

### Inventaire Git final exact (65 fichiers non commités)

Comprend l'implémentation, les correctifs validés, les ajouts éditoriaux de
l'utilisateur et la clôture documentaire. Index vide, branche/HEAD inchangés.
Aucun commit, push, merge, rebase, stash, reset, suppression de branche ou déploiement.

```text
.gitignore
PASSATION.md
README.md
astro.config.mjs
docs/BACKLOG.md
docs/BLOG-CYCLE.md
docs/BLOG.md
docs/UI-CONTRACT.md
docs/prompts/START-FEATURE.md
package.json
public/.htaccess
public/images/blog/lft-en.jpg
public/images/blog/lft-ess.jpg
public/images/blog/lft-fr.jpg
public/images/blog/lft-it.jpg
scripts/blog/check-dist.mjs
scripts/blog/check-fixtures.mjs
scripts/blog/check-html.mjs
scripts/blog/check-model.mjs
scripts/blog/check-source.mjs
scripts/blog/expected.mjs
scripts/blog/prepare-fixtures.mjs
scripts/check-breadcrumb.mjs
scripts/check-dist.mjs
scripts/check-metadata.mjs
scripts/check-site-shell.mjs
src/components/SiteBreadcrumb.astro
src/components/SiteFooter.astro
src/components/SiteHeader.astro
src/components/SiteSupport.astro
src/components/blog/BlogArticle.astro
src/components/blog/BlogCard.astro
src/components/blog/BlogIndex.astro
src/content.config.ts
src/content/blog/.gitkeep
src/content/blog/ce-que-les-ateliers-de-terrain-nous-ont-appris-sur-le-numerique-reel.md
src/content/blog/ce-que-mes-eleves-m-ont-appris-sur-la-fracture-numerique.md
src/content/blog/comite-pedagogique-la-formation-pour-tous.md
src/content/blog/comment-installer-une-application-sur-un-telephone-android.md
src/content/blog/comment-reconnaitre-un-email-de-phishing-en-30-secondes.md
src/content/blog/comment-utiliser-la-formation-pour-tous.md
src/content/blog/echec-posture-entrepreneuriale.md
src/content/blog/la-formation-devrait-aussi-rendre-a-la-societe.md
src/content/blog/la-formation-pour-tous-entra-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-joins-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-rejoint-elevenlabs-impact-program.md
src/content/blog/la-formation-pour-tous-rejoint-le-perimetre-ess.md
src/content/blog/la-passphrase-comme-securite-absolue.md
src/content/blog/les-mots-de-passe-compliques-sont-ils-vraiment-plus-securises.md
src/content/blog/pourquoi-la-formation-pour-tous-a-ete-creee.md
src/content/blog/pourquoi-nous-continuons-a-noter-nos-mots-de-passe-sur-des-papiers.md
src/content/blog/pourquoi-se-sent-on-encore-perdu-face-au-numerique.md
src/content/blog/tiktok-est-plus-simple-qu-un-envoi-de-mail.md
src/content/blog/un-coffre-fort-de-mots-de-passe-pour-reprendre-confiance.md
src/i18n/locales/en/common.json
src/i18n/locales/fr/common.json
src/i18n/locales/it/common.json
src/layouts/BaseLayout.astro
src/layouts/SiteLayout.astro
src/lib/blog-model.ts
src/lib/blog-source.ts
src/lib/blog.ts
src/pages/[lang]/blog/[...path].astro
src/styles/blog.css
src/styles/site-support.css
```

Clôture achevée. Les opérations Git sensibles restent soumises à une autorisation
distincte ; aucune n'est exécutée par cette clôture.


## Nettoyage borné de l'infrastructure interne de tests — 30 septembre 2026

Autorisation explicite de l'utilisateur sur feature/blog. Point de reprise propre :
5cf6aba (feat: integrate native multilingual blog), index vide ; ce commit humain
contient le chantier précédemment clôturé. Aucun changement Git sensible effectué.

Le banc conserve toutes les assertions, les deux builds négatifs et les cas
synthétiques nécessaires (pagination, hero, catégories vides, SEO, JSON-LD,
rebond, partage et mutations HTML). Le runner copie les sources dans un répertoire
mkdtemp sous .blog-test en excluant src/content/blog, puis y génère uniquement
son corpus synthétique. Il importe la configuration Astro normale et ne surcharge
que les emplacements root/public/build/cache ; il supprime son projet temporaire
en finally avec vérification du chemin. Le build de test et ses journaux restent
isolés sous .blog-test, ignoré par Git. Ce répertoire n'est jamais éditorial.

Les branches conditionnelles LFT_BLOG_FIXTURES ont été retirées du loader et de
la configuration de production. L'ancien flag n'a plus d'effet. blog:fixtures et
l'exécution directe du générateur ont été retirés : le runner prépare déjà ses
données. BLOG.md décrit exclusivement le corpus réel, sa maintenance et les
contrôles durables, avec une mention concise des tests internes. Pas de document
technique supplémentaire : les commentaires du runner suffisent.

Références restantes : scripts de tests internes, commande npm de non-régression,
entrée gitignore, mention concise dans BLOG.md et traces explicitement historiques
ici. Aucun chemin synthétique ni flag dans le code de production. Le modèle,
les 19 Markdown réels, catégories, pages, UI, shell, sitemap normal et .htaccess
ne sont pas modifiés. Aucune dépendance ajoutée.

Preuves finales : npm run test:blog, code 0 (31 frontmatters invalides rejetés,
19 articles éditoriaux) ; npm run test:blog:fixtures, code 0 (87 routes, builds
invalides et mutations conservés) ; npm run check, code 0 avec l'ancien flag
volontairement présent dans le processus pour prouver son innocuité. Aucun
recette-* dans le HTML normal, aucun workspace temporaire résiduel ; corpus
réel et composants sans diff. git diff --check : code 0. Journaux internes :
.blog-test/isolation-fixtures.log et .blog-test/isolation-check.log.

REVIEW : aucune attente affaiblie ; seules la préparation et l'isolation du
banc changent. Import de la configuration réelle et copie des composants évitent
une implémentation parallèle ; aucun effet sur les contrats publics. Deux erreurs
d'adaptation initiales de la configuration temporaire (chemin Windows puis types
de chemins attendus par Astro) corrigées avant le succès complet des tests.
Aucun arbitrage humain restant, aucune nouvelle recette UI nécessaire pour ce
nettoyage sans modification de rendu. Sept fichiers modifiés : astro.config.mjs,
src/content.config.ts, package.json, scripts/blog/check-fixtures.mjs,
scripts/blog/prepare-fixtures.mjs, docs/BLOG.md, docs/BLOG-CYCLE.md. Index vide,
feature/blog conservée ; aucun commit, push, merge, rebase, reset, stash,
suppression de branche ou déploiement.
