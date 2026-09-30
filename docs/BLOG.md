# Blog natif Astro

## Corpus éditorial et frontmatter

Le corpus réel est `src/content/blog/`. Tous les fichiers `.md` de ce dossier et
de ses sous-dossiers sont chargés. FR, EN et IT partagent ce dossier ; `lang`
détermine la langue, indépendamment du nom du fichier. Un nom descriptif en
minuscules avec tirets est pratique mais non imposé par le schéma ; le `slug`
frontmatter définit l'URL. Il n'existe pas de lien de traduction entre articles.

Exemple minimal complet :

```markdown
---
title: "Un titre explicite"
description: "Un résumé court dans la langue de l’article."
date: 2026-09-27
slug: un-titre-explicite
lang: fr
categories:
  - formation
keyPoints:
  - "L’essentiel à retenir."
---

Une introduction à l’article.

## Un premier sujet

Le corps de l’article.
```

Le schéma partagé est `src/lib/blog-model.ts`, la validation YAML et du corpus
est dans `src/lib/blog-source.ts`, le chargement Astro dans `src/content.config.ts`.

| Champ | Contrat |
|---|---|
| `title`, `description` | obligatoires, chaînes non vides après suppression des espaces aux extrémités |
| `date` | obligatoire, date calendaire ISO valide `YYYY-MM-DD` ou horodatage ISO avec secondes et fuseau (`Z` ou `±HH:MM`), millisecondes facultatives ; dates YAML natives également validées |
| `slug` | obligatoire, `[a-z0-9]+(?:-[a-z0-9]+)*` ; `page` et `category` réservés |
| `lang` | obligatoire, `fr`, `en` ou `it` |
| `categories` | obligatoire, liste contenant au moins un identifiant autorisé |
| `keyPoints` | obligatoire, liste contenant au moins une chaîne non vide ; génère la synthèse localisée |
| `tags` | facultatif, liste de chaînes non vides, liste vide acceptée ; aucune interface publique |

Les champs supplémentaires ne sont pas exploités par le modèle. Deux articles
d'une même langue ne peuvent partager un slug ; deux langues différentes le
peuvent sans créer une relation de traduction. Il n'y a pas de champ brouillon
ou de publication différée : tout Markdown valide du corpus entre dans le build.

Les douze IDs de catégories sont : `formation`, `securite`, `cyberforma`, `ess`,
`ia`, `inclusion-numerique`, `accessibilite-numerique`, `demarches-administratives`,
`gouvernance-pedagogique`, `harcelement-prevention`, `tips-astuces`, `reflexion`.
Leurs libellés localisés viennent de `blog.categories` dans les catalogues FR/EN/IT.

## Article et images

Le Markdown est un contenu de confiance maintenu dans le dépôt. Employer des
titres à partir de `##`. La page affiche le breadcrumb, le titre, la date UTC et
le temps de lecture, la description, puis le premier paragraphe Markdown s'il
existe, la synthèse « Ce qu’il faut retenir » et le reste du corps.
En l'absence de paragraphe initial, la synthèse précède tout le corps Markdown.
Ne pas recopier la synthèse en HTML. Les catégories restent dans les données et
les index, sans affichage dans l'article. La composition est limitée à 56,25 rem
(environ 900 px) et s'adapte aux petites largeurs.

Aucun champ d'image de couverture n'est défini dans le frontmatter. Les images
sont intégrées au corps Markdown, par exemple
`![Description utile de l’image](/images/blog/illustration.jpg)` pour un fichier
`public/images/blog/illustration.jpg`. Les images locales relatives au Markdown
sont également résolues par le rendu natif Astro, vérifié par les fixtures.
Ne pas préfixer les URL publiques par `public/`. Aucun nom de fichier d'image
particulier n'est imposé ; fournir un texte alternatif adapté au contenu.

La durée indicative compte les mots du Markdown hors code balisé et balises HTML,
divise par 200 et arrondit au supérieur, avec un minimum d'une minute.

La fin d'article contient « Pour aller plus loin » et deux actions :
- « Lire un autre article » : article immédiatement plus ancien de la même langue,
  ou voisin plus récent pour le plus ancien ; retour à l'index si l'article est seul ;
- « Partager cet article » : copie native de l'URL canonique. Le libellé du bouton
  devient la confirmation localisée pendant trois secondes, sans déplacement du
  contenu. Une annonce `role="status"` masquée visuellement accompagne la copie.
  En cas d'échec, cette annonce invite à copier l'adresse du navigateur.

## Index, catégories et pagination

- Index : `/{lang}/blog/`, puis `/{lang}/blog/page/{n}/`.
- Article : `/{lang}/blog/{slug}/`.
- Catégorie : `/{lang}/blog/category/{id}/`, puis `page/{n}/`.
- Aucune route `page/1/` ; routes inconnues en 404.
- Tri décroissant par date, puis slug lexical en cas d'égalité.
- Neuf cartes maximum par page, calculées sur le corpus de la langue ou de la
  catégorie sélectionnée ; grille de trois, deux ou une colonne selon la largeur.
- Hero indépendante : dernier article de la langue sur toute page 1, catégories
  comprises ; jamais sur les pages suivantes. Elle ne consomme ni ne retire une
  place dans la collection : son article peut aussi figurer dans la grille.
- Une catégorie vide conserve la hero de sa langue et affiche l'état vide de la
  collection. Une langue sans article affiche un état vide sans hero ni pagination.
- Titre FR de la collection : « Un peu de lecture » ; option globale du sélecteur :
  « Parcourir les catégories d’articles ». Équivalents localisés en EN/IT.

## Shell institutionnel et langues

Les pages blog utilisent `SiteLayout`. Le header et le footer pointent vers le
blog interne. Depuis toute page blog, le changement de langue desktop/mobile
mène à l'index blog de la langue cible, sans conserver query/hash et sans chercher
un article équivalent. Ce comportement est indépendant des alternates SEO.

`SiteLayout` injecte `src/components/SiteSupport.astro` une seule fois, après le
contenu et avant `SiteFooter`. « Découvrir et soutenir notre démarche » appartient
au shell institutionnel partagé, pas au blog. Styles : `src/styles/site-support.css` ;
libellés : `siteSupport` des catalogues FR/EN/IT. `AppLayout` ne l'utilise pas.
Les textes des trois blocs réutilisent la mission, les mentions sur les contenus
externes et l'introduction du comité pédagogique des catalogues institutionnels.
La navigation du header suit le contrat [UI-19/20](UI-CONTRACT.md#ui-19--navigation-institutionnelle-desktop).

## SEO et hébergement

Les routes blog sont générées dans le build principal. Canonical et sitemap
conservent un slash final sur le blog. Seuls les trois index principaux portent
les hreflang FR/EN/IT et x-default FR ; articles, catégories et pagination ne
revendiquent aucune équivalence linguistique. Le sitemap Astro couvre les routes
blog générées, y compris index et catégories vides. Le breadcrumb article comprend
Accueil, Blog et titre, avec le `BreadcrumbList` JSON-LD correspondant.

`public/.htaccess` résout directement les pages Astro, sans réécriture interne vers
le stockage Jekyll. Les redirections historiques sont conservées. Les redirections
d'index.html et de slash distinguent requêtes externes et résolutions internes.
Leur validation HTTP sur Apache/LWS reste suivie dans [BACKLOG.md](BACKLOG.md),
chantier de déploiement ; Astro dev ne simule pas Apache.

## Contrôles et fixtures

- `npm run test:blog` : modèle, cas négatifs, corpus réel et YAML.
- `npm run test:blog:fixtures` : builds invalides attendus, puis contrôle de
  26 articles FR, 14 EN, 1 IT, avec image Markdown locale et partage.
- `npm run check:blog` : HTML du build normal, après build frais.
- `npm run check:site-shell` : séparation des shells, soutien et navigation.
- `npm run check` : typage, données, build frais, HTML/SEO/sitemap et recherche.

Les fixtures générées par `scripts/blog/prepare-fixtures.mjs` restent dans
`.blog-test/`, ignoré par Git. Le build normal utilise exclusivement le corpus
réel `src/content/blog/`, enrichi par les auteurs. Aucun faux article de test
ne doit y être ajouté. La migration du corpus historique n'est pas réalisée
par le moteur et n'est pas nécessaire à son fonctionnement.

Ne pas lancer simultanément builds et serveur dev partageant ce dépôt.
Pour une recette reproductible sur fixtures, après arrêt du serveur courant :

```powershell
npm run blog:fixtures
$env:LFT_BLOG_FIXTURES = '1'
npm run astro -- dev --background
```

Revenir au corpus réel après recette :

```powershell
npm run astro -- dev stop
Remove-Item Env:LFT_BLOG_FIXTURES -ErrorAction SilentlyContinue
npm run check
```

Le flag dirige build/cache vers `.blog-test/dist` et `.blog-test/cache` ; il ne
doit pas être activé pour publication. Le corpus réel peut contenir des articles
dans les trois langues : désactiver ce flag ne garantit pas un index vide.
Les cas de corpus vide restent couverts par les contrôles du modèle et du HTML.

## Recette de référence

Sur fixtures, vérifier les index FR/EN/IT : hero plus neuf cartes au maximum ;
FR pages 2/3 : neuf puis huit cartes, sans hero. Filtrer Formation, Réflexion,
puis Sécurité : hero stable en page 1, grille/pagination recalculées, état vide
pour Sécurité. Ouvrir `/fr/blog/recette-26/` : synthèse, image, rebond vers
`recette-25`, copie de l'URL canonique sans déplacement. Changer de langue depuis
un article, une catégorie et une page paginée : index de la langue cible.

Compléter par desktop/mobile, clavier, focus, zoom 200 % et technologies
d'assistance, selon [UI-CONTRACT.md](UI-CONTRACT.md). Les tests automatiques ne
remplacent pas ces jugements. La validation du chantier et son historique sont
consignés dans [BLOG-CYCLE.md](BLOG-CYCLE.md), pas dans ce contrat durable.
