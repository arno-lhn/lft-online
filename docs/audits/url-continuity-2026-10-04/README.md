# Audit de continuité des URL — 4 octobre 2026

## Périmètre et preuve conservée

Préparation locale autorisée : redirections PUK, finalisation des redirections
historiques, robots et sitemap. Branche `modifications-ciblees`, HEAD de départ
`b37c678261c3cc80dee072c3316b0c1fcc6fc992`. Les modifications précédentes des
cartes du blog et du CTA LFT Lab sont conservées. Aucun commit, push, merge ou envoi.

Le [sitemap sauvegardé](production-sitemap.xml) a été récupéré depuis
https://formation-pour-tous.fr/sitemap.xml le 4 octobre 2026 à 12:27:26 heure de
Paris (10:27:26 UTC). Il s'agit d'un urlset sans enfant : 146 URL distinctes.
SHA-256 : `f876f5eabf8b80fd018b82815199b81dff65dc8a4f6bd3a3914e469c0c0637ac`.
Le [robots de production](production-robots.txt) est également conservé. Ces
copies sont inchangées ; le bilan ci-dessous provient du build final.

## Couverture finale

| Critère | Preuve | Résultat | Limite |
|---|---|---|---|
| Continuité des 146 URL de production | [Tableau exhaustif](coverage.md), pages réelles dans dist | 144 conservées, 2 redirigées ; 0 anomalie | Statuts HTTP non vérifiés |
| 61 anciennes variantes vers une page absente | Même corpus historique initial, destinations attendues figées | 61 corrigées ; 0 destination absente sur les 288 cas | Modèle statique des règles |
| 40 chaînes historiques | Nombre de sauts dans ce même corpus | 40 réduites à un saut ; 0 chaîne restante | HTTPS/domaine canonique, sauf cas openlab explicite |
| Langues et correspondances | Destination exacte du corpus et canonical HTML des pages cibles | 288 correspondances vérifiées, chacune en un saut | Corpus fini, pas preuve sur toute URL possible |
| Boucles | Suivi des redirections externes | 0 boucle sur 146 + 288 cas | Pas de simulation des passes internes Apache |
| Formes physiques et inconnues | [193 contrôles complémentaires](supplemental-checks.md) | 180 formes physiques, 11 chemins inconnus sans repli, 2 formes sitemap | Les absences des chemins inconnus sont attendues ; HTTP 404 à confirmer |
| Sitemap/robots | Index, enfants, annonce et copie des fichiers dans dist | robots présent, sitemap-index.xml et sitemap-0.xml présents ; 192 URL vers des pages générées | Accessibilité HTTP à confirmer |

Le [corpus historique figé](historical-cases.json) conserve les 288 entrées de
l'audit initial. Les destinations attendues des 61 formes défectueuses ont été
corrigées conformément aux correspondances validées ; aucun cas n'a été retiré
pour obtenir ce résultat. Le [tableau historique](historical-redirects.md) est
exhaustif pour ce corpus, qui ne prétend pas établir que toutes ces variantes ont
existé en production. Articles, catégories, pagination, index FR/EN/IT, fiches FR,
anciens chemins monolingues et sous-domaine openlab sont couverts.

## Corrections Apache

Les règles physiques blog traitent les index avant les chemins génériques :
`/blog/{lang}/blog/.../index.html`, avec ou sans slash final, mène directement
à `/{lang}/blog/.../`. `/blog/index.html/` mène à `/fr/blog/`.
Les familles historiques génériques blog et fiche vérifient l'existence du
`index.html` cible sous DOCUMENT_ROOT avant redirection ; aucun repli vers
l'accueil ou l'index du blog n'a été ajouté pour les slugs inconnus.

Les redirections historiques des pages FR et fiches passent avant la
normalisation du slash. La capture fiche exclut le slash final :
`/contact/` mène directement à `/fr/contact` ;
`/fiche/debloquer-son-telephone-avec-un-code-puk/` mène directement à la fiche FR.
Les index.html publics du blog, avec ou sans slash, gardent une normalisation
protégée par THE_REQUEST pour distinguer les demandes externes des résolutions
internes. Les 23 destinations littérales contrôlées existent dans le build.

| Ancien PUK, avec/sans slash | Destination finale sans slash |
|---|---|
| /en/sheet/debloquer-son-telephone-avec-un-code-puk | /en/sheet/unlock-your-phone-with-a-puk-code |
| /it/scheda/debloquer-son-telephone-avec-un-code-puk | /it/scheda/sbloccare-il-telefono-con-un-codice-puk |

Les quatre formes PUK ont un seul saut prévu. Le bloc HTTPS généré par LWS,
la normalisation du domaine, la cible openlab, la résolution interne statique et
ErrorDocument 404 sont préservés. La copie dist/.htaccess est identique à la source.

## Sitemap, robots et fichiers périmés

`public/robots.txt` autorise l'exploration publique et annonce
`https://formation-pour-tous.fr/sitemap-index.xml`. L'index annonce actuellement
`sitemap-0.xml`, présent et contrôlé. Le build ne génère pas sitemap.xml : la
règle 301 de l'ancien chemin conduit directement à l'index Astro.

La [procédure d'envoi](../../DEPLOIEMENT.md) impose une sauvegarde préalable, le
retrait du sitemap.xml physique et le remplacement de robots.txt. La [liste de
113 chemins statiques obsolètes](obsolete-static-files.txt) comprend ce sitemap
et 112 HTML absents du build final. Ces chemins sont déduits du corpus, pas d'un
inventaire LWS : retirer seulement les fichiers réellement présents et confirmés
comme anciens fichiers statiques. Aucun répertoire entier ni service externe
ne doit être effacé. L'endpoint PHP de contact, Analytics, newsletter et leurs
configurations nécessaires doivent être préservés et vérifiés séparément.

## Commandes, REVIEW et CLOSE-WORK

- `npm run check` : code 0 ; 197 pages générées, 192 URL de sitemap, 60 routes
  blog ; typage : 0 erreur, 0 avertissement, 6 indications préexistantes.
- `node docs/audits/url-continuity-2026-10-04/audit.mjs` : code 0 ; [bilan
  machine](summary.json), tableaux exhaustifs et liste des anciens fichiers.
  Les assertions portent sur les destinations attendues, canonical HTML,
  nombre de sauts, absence de boucles, fichiers et chemins inconnus.
- `git diff --check` : code 0.

REVIEW réussie : périmètre validé respecté, aucune dépendance ajoutée ;
correspondances FR/EN/IT et articles préservées, aucun repli des chemins inconnus,
aucune anomalie statique restante dans les corpus. Le diff et les assertions ont
été revus après les corrections. Aucun arbitrage de correspondance ne reste ouvert.

Apache n'a pas été trouvé dans le PATH, les processus accessibles ou les
emplacements usuels Apache24/XAMPP/WAMP inspectés. La requête CIM exhaustive des
processus était refusée ; ce constat n'est pas un inventaire complet des disques.
Aucun statut HTTP Apache/LWS n'a été testé. L'audit interprète les seules règles
externes 301 sur un corpus fini ; il ne simule pas mod_rewrite interne,
DirectorySlash, AllowOverride, le virtualhost, le proxy LWS ou les caches.

Clôture locale : décisions et implémentation explicitement validées par l'humain ;
aucune preuve humaine supplémentaire requise pour cette préparation déterministe.
La validation HTTP reste une étape post-déploiement distincte, explicitement
ouverte dans docs/BACKLOG.md. PASSATION décrit le nouveau contrat durable
robots/sitemap ; docs/DEPLOIEMENT.md décrit l'envoi borné sans prétendre clore les
intégrations ni les textes légaux. AGENTS et les protocoles IMPLEMENT, REVIEW et
CLOSE sont vérifiés sans changement ; références documentaires vérifiées.
Les observations humaines des cartes du blog restent séparées de cette mission.

Git final : branche modifications-ciblees, upstream origin/modifications-ciblees,
HEAD inchangé ; modifications attendues non commitées, index vide. Aucun fetch
supplémentaire : l'égalité des références locales ne prouve pas la fraîcheur distante.

**CLOSE WORK : PRÊT POUR OPÉRATIONS GIT AUTORISÉES** — préparation locale clôturée ;
aucune opération Git sensible ni mise en production autorisée ou réalisée.
Le chantier déploiement complet reste ouvert, avec sa recette HTTP dans la procédure.
