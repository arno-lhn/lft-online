# Incident Apache/LWS : boucle sur les URL sans slash

## État et périmètre

Correction bornée explicitement autorisée, sur `main`, HEAD de départ
`a2ee769922e00f37332bfbbccf405b1a43ac9ed9`. Working tree et index propres avant
intervention ; le favicon validé est déjà dans ce commit et reste conservé.
La correction initiale a été préparée sans opération Git sensible ni transfert LWS par Codex. La clôture et son enregistrement sur main sont ensuite explicitement autorisés par l’humain.

## GET réellement observés avant correction

Le 4 octobre 2026, à 13:26:42–13:26:44 heure de Paris, avec curl en GET :

| Chemin | Sans suivi : statut / Location | Avec suivi (maximum 4 redirections) |
|---|---|---|
| `/fr` | 301 / `https://formation-pour-tous.fr/fr/` | Alternance 301 `/fr/` et `/fr`, limite atteinte (curl 47) |
| `/fr/` | 301 / `https://formation-pour-tous.fr/fr` | Même boucle, limite atteinte (curl 47) |
| `/fr/index.html` | 200 / aucun Location | 200, aucune redirection |
| `/fr/contact` | 301 / `https://formation-pour-tous.fr/fr/contact/` | Alternance 301 avec/sans slash, limite atteinte (curl 47) |
| `/fr/blog/` | 200 / aucun Location | 200, aucune redirection |

Le réseau était bloqué dans le sandbox ; la lecture publique avec permissions
réseau a ensuite réussi. Les en-têtes montrent le cache LWS actif, avec des
réponses HIT et MISS, notamment pour les 301. Aucun corps ni donnée utilisateur
n'est conservé. Aucun appel au formulaire de contact ni message de test envoyé.

## Diagnostic et correction

La boucle observée correspond au conflit entre l'ajout du slash aux répertoires
physiques par mod_dir (`DirectorySlash On` par défaut) et sa suppression par
la règle publique hors blog. Les fichiers HTML existent et sont accessibles
directement. Sans accès aux logs/configurations LWS, l'attribution exacte de
la première 301 à mod_dir reste une inférence documentée, pas une inspection
du serveur. Voir la [documentation officielle Apache](https://httpd.apache.org/docs/2.4/mod/mod_dir.html#directoryslash).

Seul le mécanisme de résolution de `public/.htaccess` est modifié :

- `DirectorySlash Off` supprime l'ajout implicite du slash ; `Options -Indexes`
  empêche les listings de répertoires que la désactivation pourrait exposer.
- Avant la suppression du slash, les pages canoniques localisées sont réécrites
  explicitement vers leur `index.html`, uniquement si ce fichier existe.
  Hors blog : chemin sans slash ; blog : chemin avec slash. `[END]` termine
  les passes .htaccess après cette résolution interne sur Apache 2.4.
- L'ancien mécanisme tardif fondé sur `REQUEST_FILENAME -d` est retiré.
- Les redirections historiques, les PUK, les sitemaps, le bloc HTTPS LWS,
  la normalisation du domaine et `ErrorDocument 404 /404.html` sont inchangés.
  `/api/contact.php` et les autres fichiers directs ne correspondent pas à
  la règle localisée ; leur gestionnaire existant reste applicable.

## Contrôles et limites

| Contrôle | Résultat | Limite |
|---|---|---|
| `npm run check` | Code 0, 197 pages ; typage 0 erreur, 0 avertissement, 6 indications préexistantes | Aucun moteur Apache |
| Audit de continuité | Code 0 : 146 URL, 144 conservées / 2 redirigées ; 288 historiques sans destination absente, chaîne ni boucle ; 193 complémentaires | Interprétation des redirections externes ; pas DirectorySlash |
| Résolution des 195 pages localisées | Règle réelle vers le fichier index présent ; ordre avant normalisation ; exclusions PHP/XML/404 et cible inconnue contrôlées | Contrôle statique, pas traitement des passes Apache |
| Copie de `.htaccess` dans dist | Identique à la source, vérifiée par l'audit | Transfert distant non effectué |
| `git diff --check` | Code 0 | Pas de certification HTTP |

L'audit a régénéré ses sorties. Les tableaux et corpus sont conservés ; seul
le numéro de ligne de la règle interne dans le tableau historique change.
Les empreintes du bilan machine correspondent aux octets actuels du checkout.
Git a converti la copie XML en CRLF lors du changement de branche précédent :
son SHA normalisé LF reste
`f876f5eabf8b80fd018b82815199b81dff65dc8a4f6bd3a3914e469c0c0637ac`.
Le champ `capturedFileMtime` du script reflète le mtime du checkout, et non
une nouvelle récupération du sitemap. La copie de production n'a pas été
remplacée dans cette mission.

Aucun Apache local trouvé dans le PATH ; les observations de production portent
sur l’ancienne configuration. Le retour humain ci-dessous confirme le fonctionnement après remplacement ; les statuts précis, AllowOverride et les effets du proxy/cache LWS ne sont pas certifiés par une recette HTTP exhaustive.

## Remplacement et recette manuels

Sauvegarder le `.htaccess` distant, puis transférer seulement
`D:/dev_lab/07_lft/lft-online/dist/.htaccess` à la racine publique sous le nom
`.htaccess`. Purger les 301 dans le cache LWS/CDN et le cache du navigateur.
Ne retirer aucun autre fichier ni service PHP pour cette correction.

Par GET sans suivi puis avec suivi, vérifier :

- `/fr`, `/fr/contact`, `/fr/ressources` : 200 direct ; `/fr/` : un 301 vers
  `/fr`, puis 200 sans retour au slash ; `/fr/index.html` : 200.
- `/fr/blog/` et un article réel : 200 ; leur forme sans slash : un 301 vers
  la forme avec slash, puis 200. Répéter les pages équivalentes EN/IT.
- URL absente : vrai 404, aucun repli. Vérifier aussi robots, sitemaps et les
  redirections historiques/PUK conformément à la procédure existante.
- Si 500 : consulter les logs LWS et les permissions des directives ; ne pas
  désactiver toutes les redirections pour contourner ce résultat.

Commandes : `curl.exe -sS -D - -o NUL URL`, puis
`curl.exe -sS -L --max-redirs 5 -D - -o NUL URL`.

## Retour humain après remplacement sur LWS

Le 4 octobre 2026, l’utilisateur confirme avoir remplacé le `.htaccess` sur LWS et vérifié que les pages fonctionnent désormais. Cette confirmation est consignée comme retour humain de fonctionnement et valide la clôture du correctif borné. Elle ne fournit ni relevé exhaustif des URL, ni statuts/Location détaillés, ni preuve des 146 URL et 288 cas historiques. Aucun nouveau contrôle HTTP ni déploiement n’est effectué par Codex lors de cet enregistrement.

## REVIEW et état documentaire

REVIEW locale réussie : diff borné au mécanisme, contrôles existants préservés,
aucune route publique/canonical changée et aucune dépendance ajoutée.
La procédure de déploiement est mise à jour et le backlog conserve la validation
réelle LWS. PASSATION et les protocoles restent inchangés : le contrat public
de routes et la gouvernance sont conservés. Le diagnostic et les limites sont
documentés ici, sans clore le chantier déploiement.

Les contrôles techniques réussis sont réutilisés : la configuration et les sources techniques sont inchangées, seuls les documents de clôture sont complétés. `git diff --check` est relancé. REVIEW finale réussie ; validation humaine du fonctionnement reçue. Le suivi existant conserve les relevés HTTP exhaustifs, la 404 réelle, les PUK/historiques, les sitemaps, les langues et le service de contact.

**CLOSE WORK : PRÊT POUR OPÉRATIONS GIT AUTORISÉES** — correctif borné clôturé sur la base du retour humain ; commit et push explicitement autorisés sur main. Le chantier déploiement et les contrôles HTTP exhaustifs restent ouverts.
