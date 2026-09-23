# IMPLEMENT-FEATURE — Exécuter un chantier validé

## Entrée et autorisation

Ce protocole sert aux features comme aux chantiers de fond déjà cadrés avec
`START-FEATURE.md` ou `START-BACKLOG.md`. Il ne vaut pas autorisation à lui seul.
Identifier le rapport de cadrage, sa validation humaine et l'autorisation explicite
d'exécution. Si l'un manque, rapporter le blocage avant modification. Cette
autorisation couvre les transitions techniques bornées jusqu'à REVIEW puis
CLOSE-WORK ; elle n'autorise ni opération Git sensible ni déploiement.
Lire les sources selon `AGENTS.md`, puis seulement les documents spécialisés utiles.

## 1. Vérifier le point de reprise

Relever racine, branche, HEAD, référence locale `origin/main`, état du working tree
et de l'index. Vérifier la branche dédiée et le point de départ validés au cadrage.
Une reprise peut contenir les modifications attendues du chantier : les inventorier
et les confronter au rapport précédent. Arrêter face à toute modification ou
divergence inattendue ; ne pas arranger Git automatiquement. Une implémentation
sur la branche du chantier n'exige pas de revenir sur `main`.
Ne pas actualiser le remote sans autorisation ; distinguer comparaison locale et distante.

## 2. Relier le besoin aux preuves

Reprendre le périmètre IN / OUT, les contraintes, les décisions et les critères
d'acceptation validés. Pour chaque critère, préparer ce tableau et le compléter
pendant l'exécution :

| Critère d'acceptation | Contrôle ou observation | Résultat | Limite restante |
|---|---|---|---|
| Résultat observable attendu | Commande ciblée ou observation humaine | Non exécuté, réussi ou échec démontré | Ce que la preuve ne couvre pas |

Choisir les contrôles proportionnés au risque ; les commandes et leurs limites
sont décrites dans `PASSATION.md`, section « Validations de référence ».
Pour une feature significative, reprendre aussi la matrice de preuve validée au
cadrage et matérialiser, avant ou au début de l'implémentation, les contrôles
automatisables correspondant aux comportements principaux. Lorsque cela est
pertinent, constater qu'ils échouent pour la bonne raison avant l'implémentation,
puis les utiliser comme boucle de rétroaction jusqu'au résultat attendu.
Un changement documentaire sans effet sur le site peut se limiter à une revue du
diff et des références. Données, logique, UI et routes appellent leurs contrôles
ciblés. Pour l'UI, appliquer `../UI-CONTRACT.md` sans en recopier les règles.

## 3. Implémenter et vérifier

Implémenter uniquement le périmètre autorisé. Exécuter d'abord les contrôles ciblés
pour obtenir une boucle courte : changement, contrôle, diagnostic, correction,
nouveau contrôle. Ajouter quelques cas utiles lorsque le risque le justifie,
notamment des entrées invalides ; ne pas dupliquer l'implémentation dans les tests.

Corriger les échecs imputables aux modifications autorisées. L'implémentation ne
redéfinit jamais le résultat attendu : ne pas modifier une attente métier, supprimer
un test, désactiver un contrôle ou affaiblir une assertion pour obtenir du vert.
Un contrôle qui matérialise une décision humaine ne peut être changé pour s'adapter
au code sans nouvel arbitrage humain.
Si une attente validée contredit le projet réel, arrêter et exposer la décision
humaine nécessaire. Signaler séparément les problèmes préexistants ou hors périmètre
et obtenir un arbitrage avant toute correction supplémentaire.

## 4. Valider l'état final

Pour un changement affectant code, données, configuration ou outillage de validation,
exécuter `npm run check` avant restitution. Il produit un build frais avant les
contrôles de `dist` et la recherche. Une invocation ciblée de ces deux derniers
contrôles ne prouve pas la fraîcheur du build.

Après une correction, relancer les contrôles dont les preuves sont devenues périmées.
Ne pas présenter un contrôle non exécuté ou en échec comme réussi. Pour une exception
documentaire, justifier pourquoi le contrôle global n'est pas pertinent.

Conserver les validations humaines applicables : usage, UI et accessibilité selon
le contrat, qualité éditoriale, PDF/médias perçus et intégrations réelles. Un résultat
automatique vert ne constitue ni une validation humaine ni une conformité générale.

## 5. Restituer et arrêter

Fournir branche et HEAD de départ, fichiers et dépendances changés, tableau des
preuves, commandes et codes de sortie, limites, risques et validations humaines
restantes. Distinguer problèmes introduits et préexistants. Vérifier l'état Git final
et lister exactement les fichiers non commités.

Mettre à jour la documentation uniquement si nécessaire et autorisé, sans créer
d'historique dans la passation ou de second backlog. Enchaîner ensuite vers
`REVIEW-FEATURE.md` sans demander une nouvelle autorisation procédurale. Si REVIEW
renvoie un défaut clairement corrigeable dans le périmètre, revenir ici, corriger,
relancer les preuves périmées puis refaire REVIEW. Après REVIEW réussie, enchaîner
vers `CLOSE-WORK.md`, sauf validation humaine requise non encore réalisée.

S'arrêter avant toute opération Git sensible non explicitement autorisée. Commit,
merge, push et déploiement restent des décisions distinctes ; `npm run check`
n'autorise aucune de ces opérations.
