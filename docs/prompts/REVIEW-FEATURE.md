# REVIEW-FEATURE — Revoir un chantier avant validation humaine

## Objet

Évaluer une feature ou un chantier de fond implémenté à partir d'un cadrage validé.
REVIEW est une phase indépendante de contrôle dans le cycle autorisé ; elle ne
constitue pas une confirmation procédurale à redemander. Lire les sources routées
par `AGENTS.md`, le cadrage validé et le
rapport d'implémentation. Ne pas recommencer le cadrage sans contradiction démontrée.

## 1. Délimiter la revue

Relever racine, branche, HEAD, référence de départ, working tree et index. Identifier
le diff complet à revoir, y compris les fichiers non commités attendus. Ne pas exiger
un working tree propre si ces fichiers sont précisément l'objet de la revue.
Signaler toute modification inattendue ou base de comparaison ambiguë avant de
poursuivre. Ne pas modifier Git ni actualiser le remote sans autorisation.

## 2. Examiner le résultat

Comparer le diff au besoin et aux périmètres IN / OUT validés. Rechercher les
modifications parasites, régressions, contrats changés et dépendances injustifiées.
Examiner uniquement les zones concernées : données, routes, logique, i18n,
interactions, intégrations et documentation durable.

Pour l'UI/UX, appliquer `../UI-CONTRACT.md`. Vérifier que les validations humaines
pertinentes sont réalisées ou explicitement laissées en attente. Ne pas confondre
un contrôle structurel avec une validation visuelle, cognitive ou d'usage.

## 3. Examiner les preuves

Reprendre la relation du rapport d'implémentation :

**critère d'acceptation → contrôle ou observation → résultat → limite restante**.

Pour chaque test ajouté ou modifié, examiner l'attente, son lien avec le besoin et
sa capacité à détecter une régression réelle. Pour une feature significative,
confronter les preuves à la matrice validée au cadrage : vérifier que les comportements
principaux sont effectivement couverts, que la nature automatisée ou humaine de la
preuve reste justifiée et qu'aucun contrôle n'a été déplacé ou supprimé sans décision.
Vérifier les cas négatifs utiles et l'absence d'assertions affaiblies simplement pour
faire passer le contrôle. Un test vert qui ne distinguerait pas une implémentation
incorrecte de l'état attendu ne constitue pas une preuve suffisante.

Vérifier commandes, codes de sortie et état des fichiers auquel les résultats se
rapportent. Consulter le résultat de `npm run check` lorsqu'il est applicable selon
`PASSATION.md`. S'il manque ou si des changements pertinents l'ont rendu périmé,
le relancer avant de conclure ; ne pas installer automatiquement une dépendance
manquante. Éviter une nouvelle campagne sans raison lorsque les preuves sont fraîches.
Un test de recherche isolé sur un ancien `dist` n'est pas une preuve suffisante.

## 4. Qualifier les constats

Présenter les défauts actionnables avec fichier/ligne, comportement observé ou
raisonnement vérifiable, conséquence et priorité. Distinguer problème introduit,
problème préexistant et incertitude nécessitant une observation supplémentaire.
Éviter les corrections de préférence personnelle sans impact démontré.

Une correction hors périmètre doit être soumise à arbitrage humain. Pour un défaut
clairement imputable au chantier, borné et sans décision structurante, REVIEW renvoie
automatiquement vers IMPLEMENT ; les preuves périmées sont relancées et REVIEW est
rejouée. Une validation humaine requise reste un point d’arrêt réel, pas une
confirmation procédurale. Après REVIEW réussie et validation humaine applicable,
enchaîner vers `CLOSE-WORK.md`.

## 5. Restitution

Indiquer le périmètre et la base revus, les constats, les preuves examinées ou
réexécutées, leurs limites, les risques résiduels, les documents à mettre à jour et
les validations humaines encore nécessaires. Si aucun défaut n'est identifié,
l'indiquer sans revendiquer l'absence de tout risque.

Conclure sur la possibilité de passer à la validation humaine ou sur les décisions
et corrections nécessaires. S’arrêter avant `CLOSE-WORK` si une validation humaine
requise n’est pas réalisée. Après clôture documentaire, s’arrêter avant merge, push
ou déploiement ; ne pas committer sans autorisation explicite.
