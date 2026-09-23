# CLOSE-WORK — Clôturer un chantier LFT Online

## Objet

Ce protocole clôture un chantier issu de `START-FEATURE.md` ou
`START-BACKLOG.md` après réussite technique, revue et validation humaine
applicable. Il vérifie l’état documentaire réel avant toute opération Git
sensible. Il ne vaut jamais autorisation de commit, push, merge, rebase,
suppression de branche ou déploiement.

## Conditions d’entrée

La clôture peut commencer uniquement si :

- le cadrage a été validé humainement ;
- l’exécution a été autorisée ;
- IMPLEMENT et les contrôles pertinents ont réussi ;
- REVIEW a réussi sur l’état final ;
- toute validation humaine requise par le cadrage a réussi.

Si une validation humaine requise n’a pas encore eu lieu, s’arrêter et produire
un rapport d’attente. Si elle révèle un défaut borné, reprendre IMPLEMENT puis
REVIEW. Si elle révèle un arbitrage, une dépendance ou un élargissement de
périmètre, s’arrêter et demander une décision.

## 1. Vérifier la base et l’état du chantier

Relever la racine, la branche, le HEAD, le point de départ, le working tree,
l’index et les fichiers modifiés. Confronter ces éléments au cadrage et aux
rapports IMPLEMENT/REVIEW. Signaler toute modification inattendue ; ne pas
arranger Git automatiquement.

Consigner séparément :

- état technique et commandes finales ;
- résultat de REVIEW ;
- validation humaine requise, réalisée ou non applicable ;
- limite de déploiement ou d’intégration restant à vérifier.

## 2. Confronter le backlog

Lire `docs/BACKLOG.md` et le confronter au résultat réel du chantier.

- Retirer un sujet réellement terminé ; ne pas le conserver comme historique.
- Reformuler un sujet partiellement terminé pour ne garder que le travail ouvert.
- Déplacer un reliquat vers une entrée existante pertinente uniquement si son
  appartenance est claire ; ne pas créer de doublon.
- Ne pas absorber un sujet adjacent ou préexistant.
- Supprimer une section devenue vide après retrait d’un sujet.
- Rejeter toute description devenue factuellement fausse.

Toute modification du backlog doit rester directement causée par le chantier et
être décrite dans le rapport de clôture.

## 3. Confronter PASSATION et les documents normatifs

Lire `PASSATION.md` et les documents de gouvernance concernés.

- Modifier `PASSATION.md` uniquement si un invariant durable, une architecture
  stable, un contrat important ou une règle de gouvernance a changé.
- Ne pas y enregistrer l’historique du chantier ni recopier le backlog.
- Indiquer explicitement dans le rapport si aucune modification n’est nécessaire.
- Vérifier les prompts réellement concernés et leurs références croisées.
- Rechercher les titres vides, références cassées et contradictions entre
  `AGENTS.md`, `PASSATION.md`, START, IMPLEMENT, REVIEW et CLOSE-WORK.

## 4. Décider de l’état documentaire

Classer chaque document concerné comme :

- mis à jour, avec justification de l’invariant changé ;
- vérifié sans modification, avec justification ;
- bloqué par une décision humaine.

Ne pas modifier un document uniquement pour enregistrer la clôture ou son
historique.

## 5. Rapport obligatoire

Le rapport doit indiquer :

- état technique final ;
- résultat de REVIEW ;
- validation humaine requise, réalisée ou non applicable ;
- état du backlog et changements effectués ;
- reliquats et emplacement de leur suivi ;
- état de `PASSATION.md` ;
- autres documents normatifs vérifiés ou modifiés ;
- références et sections vérifiées ;
- fichiers modifiés ;
- état Git final ;
- limites de validation, notamment déploiement et intégrations réelles ;
- verdict de clôture.

## 6. Matrice de transitions et de clôture

| Situation | Transition attendue | Arrêt humain ? |
|---|---|---|
| Chantier réussi sans preuve humaine | REVIEW réussie → CLOSE-WORK | Non |
| Preuve humaine requise et réussie | REVIEW réussie → validation humaine → CLOSE-WORK | Oui, pour la preuve |
| Validation humaine révélant un défaut borné | IMPLEMENT → REVIEW → validation applicable → CLOSE-WORK | Non, si aucune décision nouvelle |
| REVIEW révélant un défaut borné | IMPLEMENT → contrôles → REVIEW | Non |
| Décision structurante manquante | Rapport de blocage | Oui |
| Élargissement de périmètre nécessaire | Rapport de blocage | Oui |
| Dépendance nouvelle non autorisée | Rapport de blocage | Oui |
| Sujet backlog terminé | Retrait du sujet | Non |
| Retrait laissant une section vide | Suppression de la section | Non |
| Reliquat appartenant clairement à un chantier ouvert | Déplacement sans doublon | Non |
| PASSATION non concernée | Aucune modification, justification dans le rapport | Non |
| PASSATION concernée | Mise à jour de l’invariant durable, sans historique | Non, si le changement est déjà décidé |
| CLOSE-WORK réussi | Arrêt avant les opérations Git sensibles | Oui pour toute opération non autorisée |

## 7. Verdicts

Terminer par un seul verdict :

- arbitrage ou validation humaine manquante : **CLOSE WORK : EN ATTENTE HUMAINE** ;
- incohérence documentaire ou technique à corriger dans le périmètre :
  **CLOSE WORK : CORRECTION NÉCESSAIRE** ;
- clôture documentaire réussie, opérations Git encore interdites :
  **CLOSE WORK : PRÊT POUR OPÉRATIONS GIT AUTORISÉES**.

Après un verdict, s’arrêter. Les opérations Git et le déploiement restent des
décisions distinctes.
