# Formulaire Contact : endpoint localhost intégré au build public

## État et cause démontrée

Investigation et correction bornée autorisées sur `main`, HEAD
`86c0012603855de4c36b48227f8bfafe28568498`. Index et working tree propres au
départ. Favicon et correctif Apache conservés ; aucun commit, push ou déploiement.

Les GET publics des pages `/fr/contact`, `/en/contact` et `/it/contatto`
montrent tous une action de formulaire
`http://localhost/07_lft/lft-contact/api/contact.php`. Le build local initial
contenait la même action, provenant de `PUBLIC_CONTACT_ENDPOINT` dans
`.env.local` (fichier ignoré, non publié). Cette adresse désigne l'ordinateur
du visiteur, pas le PHP de formation-pour-tous.fr : le mauvais routage est
démontré. Aucun POST public n'a été exécuté pour ce diagnostic.

Le GET 405 JSON du PHP public est un constat fourni par l'humain. Il prouve
l'exécution du chemin GET, pas celle des validations POST ni de `mail()`.
Le CORS localhost du PHP n'est pas retenu comme cause : avec la bonne action,
les pages Contact et le PHP sont sur la même origine.

## PHP local, dépendances et contrat

Le service est hors du dépôt Astro :
`D:/dev_lab/07_lft/lft-contact/api/contact.php`. Le répertoire ne contient que
ce fichier, sans include, autoload ou fichier de configuration séparé. Le
transport est `mail()` natif ; ses paramètres SMTP/sendmail dépendent de PHP
et de l'hébergement. Aucun secret ni copie de configuration privée n'est ajouté
au dépôt. Le service local et la configuration LWS n'ont pas été modifiés.

| Type | Champs effectivement envoyés et lus par le PHP |
|---|---|
| Tous | `contact_type` ; honeypot `website`, vide |
| contribution | `contribution_email`, `content_subject`, `contribution_message` |
| follow | `follow_email`, `follow_consent=yes` |
| project | `project_first_name`, `project_last_name`, `project_email`, `project_phone`, `project_profile`, `project_need`, `specific_topic`, `project_description` |
| partnership | `partnership_first_name`, `partnership_last_name`, `partnership_email`, `partnership_phone`, `partnership_message` |

Les panneaux inactifs sont désactivés et absents de FormData. Les quatre
`contact_type`, profils, besoins et sujets spécifiques correspondent aux listes
du PHP. L'email, les longueurs, le téléphone et le consentement sont validés
côté serveur ; `specific_topic` est exigé pour `project_need=specific`.
Le PHP rejette les valeurs non textuelles, puis applique ses validations.

Le navigateur envoie un POST multipart avec `new FormData(form)` et Accept JSON,
sans imposer lui-même le Content-Type/boundary. Réponses PHP prévues : GET 405
JSON, OPTIONS 204 vide intentionnel, honeypot 400 JSON, validations 422 JSON,
échec du transport 500 JSON `ok:false`, acceptation par le transport 200 JSON
`ok:true`. Le navigateur n'affiche le succès que si HTTP est réussi et
`result.ok === true`. Une erreur réseau ou de parsing JSON rejoint le message
« erreur technique » ; un JSON de refus rejoint le message d'échec ordinaire.

## Autres chemins examinés, non attribués à cet incident

- Le type PHP `never` exige PHP 8.1 ou plus ; le local est PHP 8.1.10. Une
  incompatibilité de syntaxe empêcherait aussi le GET du fichier de fonctionner.
- `mb_strlen` nécessite mbstring, présent localement ; le GET ne teste pas cette
  extension. Une absence en production peut provoquer une erreur fatale POST.
- `mail()` peut retourner false (géré en JSON 500) ou générer un warning/erreur.
  Un `display_errors` actif pourrait contaminer le JSON avec du HTML. Une
  désactivation de la fonction ou une erreur fatale peut éviter `respond()`.
- Un encodage UTF-8 invalide peut faire échouer `json_encode` sans gestion
  explicite dans ce PHP. Aucun tel POST n'a été observé en production.
- Les journaux locaux Apache et sendmail accessibles ont été filtrés par
  `lft-contact`/`contact.php` : aucune ligne correspondante, aucun détail sensible
  affiché. Les logs LWS, la version/configuration PHP distante et la réponse
  POST réellement reçue par le navigateur ne sont pas disponibles.

Ces possibilités ne justifient aucune correction PHP sans preuve supplémentaire.

## Correction et preuves

`ContactPage.astro` utilise maintenant l'endpoint configuré uniquement lorsque
`import.meta.env.DEV` est vrai. Tout build public utilise `/api/contact.php`.
Un contrôle ajouté à `scripts/check-dist.mjs` exige cette action et POST dans
les trois HTML. Il a échoué sur l'ancien build pour les trois routes, puis
réussi sur le build corrigé, sans affaiblir les contrôles existants.

| Contrôle | Résultat | Limite |
|---|---|---|
| PHP `-l` | Syntaxe valide | PHP distant non inspecté |
| 16 contrôles HTTP locaux | GET/OPTIONS, honeypot, validation, consentement et sujet ; 4 succès et 4 échecs de transport JSON vérifiés | Serveur PHP local, aucune livraison réelle |
| Transport neutralisé | `disable_functions=mail`, puis substitut défini par auto_prepend ; 8 appels au substitut seulement | Le transport réel n'est pas validé |
| 5 chemins de soumission du script réel | fetch simulé : succès, HTTP 500, `ok:false`, réseau, JSON invalide ; reset uniquement après succès | DOM minimal, pas inspection navigateur réelle |
| `npm run check` | Code 0, 197 pages ; 0 erreur/avertissement, 6 indications préexistantes | Ni LWS ni réception de mail |
| Build FR/EN/IT | Action `/api/contact.php` ; assets référencés identiques aux GET publics | Cache après remplacement à contrôler |
| `git diff --check` | Code 0 | Aucun déploiement |

Les essais PHP utilisent FormData et des identités fictives, sur 127.0.0.1.
La fonction native mail est désactivée avant toute inclusion du service : aucun
message réel ni inscription newsletter. Les fixtures sont créées hors dépôt
dans un dossier temporaire dédié, puis supprimées ; le serveur de test est arrêté.
Le succès du substitut ne prouve pas la réception d'un mail réel.

## Fichiers exacts à remplacer sur LWS

Après sauvegarde des fichiers distants, transférer seulement :

| Fichier du build local | Chemin à la racine publique LWS |
|---|---|
| `dist/fr/contact/index.html` | `fr/contact/index.html` |
| `dist/en/contact/index.html` | `en/contact/index.html` |
| `dist/it/contatto/index.html` | `it/contatto/index.html` |

Aucun PHP, `.htaccess`, `.env.local` ou fichier de secrets à transférer pour
cette cause. Les références aux assets du build corrigé sont identiques à celles
des trois pages actuellement publiées. Purger le cache des pages Contact, puis
confirmer en GET/DevTools que l'action et la requête ciblent le domaine public.
Un envoi réel et sa réception restent une validation humaine séparée.

Si une erreur persiste, récupérer sur une tentative existante : URL exacte du
POST, statut, éventuels Location, Content-Type, corps de réponse expurgé et
message console ; relever l'heure pour retrouver les lignes PHP/error_log LWS.
Pour un rejet sans statut, conserver le message réseau/console. Masquer cookies,
tokens, emails, téléphone, texte du message et toute valeur SMTP. Ne pas répéter
une soumission susceptible d'envoyer un mail sans autorisation distincte.

## REVIEW et clôture

REVIEW locale réussie : correction limitée à la cause démontrée, PHP inchangé,
aucun faux succès introduit, contrôle de non-régression sur le build public.
PASSATION et la procédure précisent le contrat durable de même origine en
production ; le backlog conserve la validation du POST réel et de la livraison.
Les protocoles et les contrats Apache/UI sont conservés. Aucun secret, build ou
fixture de test n'est ajouté aux fichiers destinés au dépôt.

**CLOSE WORK : EN ATTENTE HUMAINE** — remplacement manuel des trois pages et
validation du POST réel/de la réception ; préparation et revue locales terminées.
