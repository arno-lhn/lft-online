# Construction MIME du mail de contact — 2026-10-04

## Périmètre et preuves

Correction explicitement autorisée du PHP externe, sans envoi réel, SMTP nouveau,
DNS, commit, push ou déploiement. Le correctif d'endpoint du site est conservé.
Base : main, HEAD et référence locale origin/main
`86c0012603855de4c36b48227f8bfafe28568498`, index vide. Les changements
précédents du chantier contact sont attendus ; aucun fetch exécuté.

Retour humain LWS : message détruit, score 8,339474 ; MISSING_MID=2.5,
FREEMAIL_REPLYTO_NEQ_FROM=2, R_BAD_CTE_7BIT=1.05, SUBJECT_NEEDS_ENCODING=1,
RPATH_DIF_FROM=1, R_MIXED_CHARSET=0.789474, RCVD_NO_TLS_LAST=0.1,
MIME_GOOD=-0.1. Enveloppe observée : mail_php@formation-pour-tous.fr ;
From : no-reply@formation-pour-tous.fr ; identifiant ajouté au transport :
31AA6807703@no.message.id. Sujet et accents déformés selon ce retour.

Source inspectée : `D:/dev_lab/07_lft/lft-contact/api/contact.php`.
UTF-8 strict valide, sans BOM. Aucun include, Composer, vendor ou bibliothèque
mail présent dans le service externe. Transport conservé : `mail()`.
Le fichier initial ne construisait pas de Message-ID, ne codait pas le sujet
et envoyait un corps UTF-8 sans Content-Transfer-Encoding.

## Correction

- Encodage interne UTF-8 explicitement fixé avant la construction MIME.
- Sujet encodé RFC 2047 avec mb_encode_mimeheader, UTF-8/Base64 et pliage CRLF.
  mbstring était déjà requis par les validations du formulaire.
- Corps UTF-8 encodé Base64, lignes de 76 caractères maximum, CRLF ;
  Content-Type text/plain; charset=UTF-8 et Content-Transfer-Encoding base64.
- Message-ID avec 128 bits aléatoires et domaine formation-pour-tous.fr,
  plus Date RFC 2822.
- Reply-To du visiteur conservé ; refus explicite des caractères de contrôle
  avant FILTER_VALIDATE_EMAIL. Les validations métier sont conservées.
- Destinataire info@formation-pour-tous.fr et From no-reply@formation-pour-tous.fr
  conservés. Aucun Return-Path ni paramètre d'enveloppe ajouté.
- Réponses JSON conservées : mail() false → HTTP 500 / ok false ; true → 200 /
  ok true. L'acceptation par mail() ne confirme pas la livraison.

Références : [mb_encode_mimeheader](https://www.php.net/manual/en/function.mb-encode-mimeheader.php),
[mail et enveloppe](https://www.php.net/manual/en/function.mail.php).

## Preuves locales

PHP 8.1.10 local, mbstring disponible. php -l : réussi, code 0.
Test reproductible depuis le dépôt :

```powershell
node docs/audits/test-contact-mail.mjs 'C:\laragon\bin\php\php-8.1.10-Win32-vs16-x64\php.exe' 'D:\dev_lab\07_lft\lft-contact\api\contact.php'
```

Le harness désactive mail() natif avant de définir un substitut et charge le
véritable endpoint avec des données fictives example.invalid. Aucun serveur
SMTP ni inscription newsletter n'est sollicité. Les captures temporaires sont
supprimées après exécution.

24 cas réussis, code 0 : quatre types × succès/échec du transport, douze
tentatives d'injection CRLF/LF/NUL, GET, type inconnu, honeypot et consentement
absent. Huit messages analysés : décodage des sujets exacts, accents français,
italiens et emoji du corps, charset/CTE, longueurs MIME, Date, unicité des
Message-ID, From/Reply-To, absence de Return-Path et d'override d'enveloppe.
Le même contrôle échoue sur l'ancien PHP pour le sujet accentué non encodé.

Contrôle du diff externe : uniquement validation des en-têtes et construction
MIME ; aucun changement de données métier, destinataire ou transport.
Diff externe sans erreur de whitespace. npm run check : réussi, code 0, build
frais et contrôles du site réussis ; il ne teste pas ce PHP extérieur à dist.

## Transfert manuel et limites

Un seul fichier de cette correction à transférer, après sauvegarde distante :
`D:/dev_lab/07_lft/lft-contact/api/contact.php` → `/api/contact.php` dans la
racine publique LWS. Aucun fichier dist, dépendance ou secret à ajouter.
Les pages Contact du précédent correctif d'endpoint restent nécessaires si elles
n'ont pas déjà été remplacées.

Demander à LWS quel expéditeur From est autorisé pour l'enveloppe réellement
imposée mail_php@formation-pour-tous.fr, et quel réglage permet leur alignement.
Ne pas supposer qu'une adresse est autorisée, forcer Return-Path ou changer DNS.
Le Reply-To différent est nécessaire pour répondre au visiteur ; la règle
FREEMAIL_REPLYTO_NEQ_FROM peut donc subsister. TLS du dernier relais et
authentification SPF/DKIM/DMARC relèvent du service d'envoi, pas de cet encodage.

Après transfert explicitement autorisé, un envoi réel distinctement autorisé
devra établir : réception, accents, sujet, Message-ID, expéditeur d'enveloppe,
résultats d'authentification et nouveau verdict du filtre LWS. Aucun score
antispam futur ni livraison n'est garanti par les tests locaux.

## REVIEW et clôture

REVIEW locale : périmètre borné respecté, validations métier et contrat JSON
conservés, aucune dépendance nouvelle, aucune adresse inventée ; pas de défaut
identifié dans la construction MIME testée. La validation réelle LWS reste ouverte.
Suivi dans le chantier déploiement/contact existant de BACKLOG.md.
PASSATION et procédure de déploiement restent valides ; aucun invariant nouveau.
Préparation technique locale terminée ; CLOSE WORK : EN ATTENTE HUMAINE pour
le réglage/contrôle LWS et la validation d'un envoi réel autorisé.
