# Envoi Astro sur Apache/LWS — continuité des URL

Cette procédure porte sur la publication du build statique et la continuité des
URL. Elle est préparée localement ; elle n'a pas encore été exécutée ni validée
sur LWS dans son ensemble. Le remplacement du `.htaccess` a fait l’objet d’un retour humain positif, consigné dans [le rapport du correctif](audits/apache-routing-2026-10-04.md), sans recette HTTP exhaustive. Un nouvel envoi exige une autorisation humaine distincte. Les intégrations,
le consentement Analytics et les textes légaux restent suivis dans
[BACKLOG.md](BACKLOG.md) : cette procédure ne clôture pas le chantier complet.

## Avant un envoi autorisé

1. Sauvegarder hors de la racine publique l'intégralité du site actuellement
   servi, fichiers cachés compris (`.htaccess`), `robots.txt`, tous les sitemaps,
   le service PHP de contact et sa configuration. Conserver l'inventaire distant,
   les permissions et les paramètres utiles LWS, ainsi qu'une restauration
   possible. La copie du sitemap dans l'audit ne remplace pas cette sauvegarde.
2. Produire le build avec `npm run check`, puis lancer
   `node docs/audits/url-continuity-2026-10-04/audit.mjs` et `git diff --check`.
   Vérifier les résultats avant de transférer le **contenu** de `dist` à la
   racine publique correspondant au domaine, y compris `dist/.htaccess`.
3. Identifier et préserver les services hébergés hors build. Le formulaire
   utilise `/api/contact.php` sur le même domaine en production (`PUBLIC_CONTACT_ENDPOINT` est réservé au développement) : ce PHP,
   ses secrets, sa configuration et ses dépendances ne sont pas produits dans
   `dist` et ne doivent pas être effacés. Vérifier la valeur d'endpoint utilisée
   par le build sans publier les secrets. Préserver les services et paramètres
   nécessaires à Google Analytics, à la newsletter et au consentement ; leur
   réintégration effective reste à vérifier. Ne pas remplacer aveuglément toute
   la racine distante par `dist`, ni retirer des fichiers inconnus.

## Fichiers obsolètes et transfert

- Retirer le **fichier physique `sitemap.xml` à la racine publique**. Il est
  remplacé fonctionnellement par la règle 301 vers `sitemap-index.xml`, pas par
  un nouveau fichier portant son ancien nom. Remplacer `robots.txt` par celui
  du build ; transférer `sitemap-index.xml` et tous les enfants qu'il annonce
  (actuellement `sitemap-0.xml`). Aucun ancien sitemap ne doit rester annoncé.
- Confronter à la sauvegarde distante les 112 anciens fichiers HTML nommés
  précisément dans [obsolete-static-files.txt](audits/url-continuity-2026-10-04/obsolete-static-files.txt)
  (113 lignes avec `sitemap.xml`). Retirer **seulement ceux présents**, après
  vérification qu'ils appartiennent à l'ancien site statique : anciens chemins
  non localisés, anciens chemins physiques blog FR/EN/IT et les deux anciens
  chemins PUK EN/IT. Les lignes sont relatives à la racine publique, sans joker.
  Elles sont déduites des URL de l'audit et absentes du nouveau build ; leur
  présence réelle sur LWS n'a pas été observée. Ne supprimer aucun répertoire
  entier, notamment `blog`, `api` ou les répertoires linguistiques.
- L'inventaire distant peut révéler d'autres HTML/assets/sitemaps périmés que le
  corpus ne permet pas de nommer. Les signaler pour arbitrage, sans purge
  automatique. Les services externes et le document-root du sous-domaine
  `openlab` doivent être inventoriés séparément ; cette liste ne les couvre pas.
- Transférer tous les fichiers du build validé, avec les nouvelles pages cibles
  et les assets ; activer le `.htaccess` final lorsque ces cibles sont en place.
  Conserver le bloc HTTPS LWS tel que livré, la résolution statique et la 404.
  Vérifier les permissions et tout cache hébergeur/CDN réellement utilisé.

## Recette HTTP après envoi

### Résolution sans slash et cache LWS

Le `.htaccess` utilise `DirectorySlash Off`, `Options -Indexes` et une
réécriture interne explicite des pages localisées canoniques vers leur
`index.html` avec `[END]` (Apache 2.4), avant la suppression des slashs hors blog.
Cela évite le conflit entre l'ajout du slash par mod_dir et sa suppression par
mod_rewrite. Les fichiers directs, notamment `/api/contact.php`, restent servis
par leur gestionnaire existant. Les anciens liens gardent leurs redirections.

Pour remplacer seulement cette configuration : sauvegarder le `.htaccess`
distant, transférer `dist/.htaccess` à la racine publique sous le nom `.htaccess`
et purger le cache LWS/CDN des anciennes réponses 301. Ne retirer ni PHP ni
autre fichier pour cette correction. Vérifier que l'hébergement autorise ces
directives (`AllowOverride`/`Indexes`/`Options`) ; une réponse 500 nécessite
l'examen des logs LWS, pas une désactivation générale des redirections.
Confirmer ensuite par GET sans suivi puis avec suivi : `/fr`, `/fr/`,
`/fr/index.html`, `/fr/contact`, `/fr/ressources`, `/fr/blog/` et une URL absente.
Les pages canoniques doivent répondre 200 ; `/fr/` doit faire un seul 301 vers
`/fr`, sans retour au slash. Confirmer aussi EN/IT, un article du blog et la 404.
Les résultats de l'analyse statique ne valident pas DirectorySlash sur LWS.

Depuis `https://formation-pour-tous.fr`, confirmer par GET :

| Demande | Résultat attendu |
|---|---|
| `/en/sheet/debloquer-son-telephone-avec-un-code-puk`, avec/sans slash | 301 direct vers `/en/sheet/unlock-your-phone-with-a-puk-code`, puis 200 EN |
| `/it/scheda/debloquer-son-telephone-avec-un-code-puk`, avec/sans slash | 301 direct vers `/it/scheda/sbloccare-il-telefono-con-un-codice-puk`, puis 200 IT |
| `/contact/` ; `/fiche/debloquer-son-telephone-avec-un-code-puk/` | 301 direct vers `/fr/contact` ; `/fr/fiche/debloquer-son-telephone-avec-un-code-puk`, puis 200 |
| `/blog/index.html`, avec/sans slash | 301 direct vers `/fr/blog/`, puis 200 |
| `/blog/{fr,en,it}/blog/index.html`, avec/sans slash | 301 direct vers `/{lang}/blog/`, puis 200 dans la langue correspondante |
| Anciens articles, catégories et pagination de `historical-cases.json` | Destination exacte du corpus, un seul saut depuis HTTPS/domaine canonique, puis 200 |
| `/robots.txt` | 200 ; exploration autorisée et annonce de `/sitemap-index.xml` |
| `/sitemap.xml`, avec/sans slash | 301 direct vers `/sitemap-index.xml`, puis 200 XML ; aucun ancien fichier servi |
| `/sitemap-index.xml` et chacun de ses enfants | 200 XML valide ; URL canoniques du build |
| `/url-inexistante-controle-lft-20261004`, `/blog/fr/blog/slug-inconnu-audit/index.html` et `/fr/blog/slug-inconnu-audit/` | Véritable 404, aucun repli vers l'accueil ou le blog |

Exécuter aussi la comparaison HTTP exhaustive des 146 anciennes URL de
[coverage.md](audits/url-continuity-2026-10-04/coverage.md) et des 288 cas de
[historical-redirects.md](audits/url-continuity-2026-10-04/historical-redirects.md).
Contrôler le `Location`, le nombre de sauts, la langue et le slash canonique ;
ouvrir les destinations pour détecter une 404 visuelle servie avec un statut 200.
Tester la résolution interne des pages sans slash, le blog avec slash,
HTTP/www et `openlab` pour exclure les boucles liées à DirectorySlash ou au proxy.

Sur Windows : `curl.exe -sS -D - -o NUL URL` relève le premier statut en GET ;
`curl.exe -sS -L --max-redirs 5 -D - -o NUL URL` montre la chaîne. HEAD peut
compléter ces contrôles mais ne remplace pas GET si le serveur les distingue.
Vérifier enfin le formulaire et les intégrations avec un scénario autorisé,
sans envoi de message de test non autorisé. En cas de régression, arrêter et
faire arbitrer la restauration depuis la sauvegarde.

Les preuves locales sont statiques : elles ne certifient ni mod_rewrite,
AllowOverride, DirectorySlash, le virtualhost, le proxy LWS ni les statuts HTTP.
