# UI-CONTRACT — LFT Online

## 1. Objet

Ce document définit les règles UI, UX et d’accessibilité cognitive applicables à LFT Online.

Le code Astro actuel constitue la base fonctionnelle.

Ce contrat ne remplace pas les exigences RGAA/WCAG déjà traitées au niveau structurel.

Il ajoute des règles de conception destinées à réduire la charge cognitive des utilisateurs pouvant rencontrer des difficultés avec le numérique.

Toute modification UI/UX doit respecter ce contrat.

---

## 2. Priorités

Ordre de priorité obligatoire :

1. compréhension ;
2. accessibilité fonctionnelle ;
3. lisibilité ;
4. prévisibilité ;
5. simplicité ;
6. cohérence ;
7. esthétique.

Une amélioration esthétique ne doit pas dégrader un niveau supérieur.

---

## UI-01 — Deux univers distincts

### OBJECTIF

Maintenir une distinction claire entre le site institutionnel et l’application de ressources.

### OBLIGATOIRE

Univers Site :
- utiliser `SiteLayout` ;
- utiliser `SiteHeader` ;
- hériter de `SiteSupport` via `SiteLayout`, après le contenu et avant le footer,
  avec exactement une section « Découvrir et soutenir notre démarche » par page ;
- utiliser `SiteFooter`.

Univers Application :
- utiliser `AppLayout` ;
- utiliser `AppNavbar`.

### INTERDIT

- afficher la navigation institutionnelle dans l’univers Application ;
- afficher `SiteSupport` dans l’univers Application ;
- afficher la navigation applicative dans les pages institutionnelles ;
- fusionner les deux systèmes de navigation pour des raisons esthétiques.

---

## UI-02 — Hiérarchie d’un écran

### OBJECTIF

Permettre à l’utilisateur d’identifier immédiatement le rôle de la page.

### OBLIGATOIRE

Chaque écran doit rendre clairement identifiable :
- le titre principal ;
- le contenu principal ;
- l’action principale lorsqu’elle existe ;
- les actions secondaires.

### INTERDIT

- plusieurs CTA visuellement concurrents ;
- plusieurs blocs ayant le même niveau de priorité sans nécessité ;
- une action principale uniquement identifiable au hover.

---

## UI-03 — Une seule action principale

### OBJECTIF

Réduire l’hésitation.

### OBLIGATOIRE

Sur un écran donné :
- une seule action peut utiliser le style visuel principal ;
- les autres actions doivent avoir un niveau visuel secondaire ;
- le libellé doit décrire le résultat attendu.

### INTERDIT

Utiliser un libellé générique lorsqu’un libellé précis est possible, notamment :
- `Continuer`
- `Valider`
- `Cliquez ici`

### ACCEPTÉ

Exemple :
- `Accéder aux ressources gratuites`

---

## UI-04 — Vocabulaire explicite

### OBJECTIF

Ne pas demander à l’utilisateur de décoder l’interface.

### OBLIGATOIRE

- employer des mots courants ;
- utiliser des libellés d’action explicites ;
- écrire les noms de langue en entier ;
- éviter le jargon lorsque le terme courant existe.

### INTERDIT

Lorsque l’espace permet le libellé complet :
- `FR`
- `EN`
- `IT`

### OBLIGATOIRE POUR LES LANGUES

Afficher :
- `Français`
- `English`
- `Italiano`

Ne pas utiliser uniquement des drapeaux.

---

## UI-05 — Typographie fonctionnelle

### OBJECTIF

Maintenir une lecture simple et stable.

### OBLIGATOIRE

Utiliser principalement :
- Inter pour l’interface et les contenus fonctionnels ;
- Playfair Display uniquement pour les titres éditoriaux ou de fort niveau hiérarchique.

### INTERDIT

Utiliser Playfair Display pour :
- boutons ;
- formulaires ;
- petits libellés ;
- navigation ;
- longs contenus fonctionnels.

### OBLIGATOIRE

- ne pas réduire fortement la taille du texte pour faire tenir davantage d’éléments ;
- préférer un retour à la ligne à une réduction de lisibilité.

---

## UI-06 — Largeurs de contenu

### OBJECTIF

Adapter la largeur au type de tâche.

### OBLIGATOIRE

Prévoir trois familles de largeur :

1. Institutionnel :
   - largeur relativement généreuse.

2. Application :
   - largeur intermédiaire adaptée aux grilles et choix.

3. Lecture pédagogique :
   - largeur plus étroite pour les fiches et contenus longs.

### INTERDIT

- utiliser une largeur maximale unique pour toutes les pages ;
- étirer un texte long sur toute la largeur disponible.

---

## UI-07 — Espacement

### OBJECTIF

Utiliser l’espace pour exprimer les relations entre éléments.

### OBLIGATOIRE

- utiliser les tokens d’espacement existants ;
- garder moins d’espace à l’intérieur d’un groupe qu’entre deux groupes ;
- séparer clairement deux blocs ayant des fonctions différentes ;
- sur mobile, préférer le retour à la ligne à la compression.

### INTERDIT

- réduire les espacements uniquement pour faire tenir plus de contenu ;
- multiplier les séparateurs visuels si l’espacement suffit ;
- introduire des valeurs arbitraires répétées si un token peut être utilisé.

---

## UI-08 — Densité

### OBJECTIF

Limiter la quantité d’informations simultanément visibles.

### OBLIGATOIRE

Le nombre de colonnes doit dépendre de la lisibilité des éléments.

### INTERDIT

- augmenter automatiquement le nombre de colonnes parce que l’écran est large ;
- compresser plusieurs actions dans une même rangée si leur lecture devient difficile ;
- afficher des informations secondaires sans utilité immédiate.

### ACCEPTÉ

Exemple responsive :
- 3 colonnes ;
- puis 2 ;
- puis 1.

---

## UI-09 — Cartes interactives

### OBJECTIF

Rendre une carte interactive identifiable avant toute interaction.

### OBLIGATOIRE

Une carte interactive doit disposer de :
- une limite visuelle claire ;
- un titre visible ;
- une zone cliquable suffisamment grande ;
- un état focus visible ;
- un état sélectionné distinct lorsqu’il existe.

### INTERDIT

- rendre une carte compréhensible uniquement au hover ;
- révéler l’action uniquement au hover ;
- utiliser uniquement la couleur pour signaler la sélection.

### ACCEPTÉ

- icône en complément du titre ;
- changement discret de bordure ou de fond au hover/focus.

---

## UI-10 — Cartes non interactives

### OBJECTIF

Ne pas créer de faux contrôles.

### OBLIGATOIRE

Une carte non disponible ou informative doit rester non interactive.

### INTERDIT

- donner un aspect de bouton à un élément non interactif sans explication ;
- ajouter un état de contrôle désactivé à un simple bloc informatif.

---

## UI-11 — Boutons

### OBJECTIF

Rendre l’action immédiatement identifiable.

### OBLIGATOIRE

Un bouton doit :
- ressembler à un contrôle interactif ;
- contenir un texte explicite ;
- disposer d’une surface suffisamment grande ;
- conserver un focus visible ;
- rester compréhensible sans hover.

### INTERDIT

- utiliser uniquement une icône pour une action importante si son sens peut être ambigu ;
- utiliser une taille de contrôle très réduite pour gagner de la place.

---

## UI-12 — Liens

### OBJECTIF

Distinguer la navigation du texte ordinaire.

### OBLIGATOIRE

- un lien doit être visuellement identifiable comme navigation ;
- son libellé doit être explicite ;
- un bouton doit être utilisé pour une action, un lien pour une navigation.

### INTERDIT

- lien ressemblant exactement à du texte non interactif sans autre indice ;
- confusion volontaire entre bouton et lien pour des raisons graphiques.

---

## UI-13 — Couleur

### OBJECTIF

Utiliser la couleur pour porter une information ou une hiérarchie.

### OBLIGATOIRE

La couleur peut servir à :
- indiquer une action principale ;
- indiquer une sélection ;
- différencier des niveaux hiérarchiques ;
- signaler un état.

### INTERDIT

- multiplier les couleurs d’accent ;
- utiliser une couleur uniquement pour décorer ;
- communiquer une information uniquement par la couleur.

### OBLIGATOIRE

Le bleu d’accent doit rester suffisamment rare pour conserver sa fonction de repère.

---

## UI-14 — Contraste

### OBJECTIF

Maintenir une lecture accessible sans rechercher une agressivité visuelle inutile.

### OBLIGATOIRE

- respecter les seuils de contraste applicables ;
- parmi plusieurs combinaisons conformes, préférer la moins agressive visuellement ;
- maintenir les textes secondaires lisibles.

### INTERDIT

- diminuer volontairement le contraste sous un seuil applicable ;
- rechercher le contraste maximal comme règle esthétique systématique.

---

## UI-15 — Formes et surfaces

### OBJECTIF

Utiliser les formes pour structurer l’information.

### OBLIGATOIRE

Privilégier :
- surfaces simples ;
- bordures ;
- rayons cohérents ;
- différences de fond limitées.

### INTERDIT

Sans justification fonctionnelle :
- glassmorphism ;
- formes décoratives répétées ;
- surfaces flottantes ;
- effets volumétriques complexes.

---

## UI-16 — Ombres

### OBJECTIF

Réserver les ombres aux situations de superposition.

### OBLIGATOIRE

Préférer en premier :
- bordure ;
- espace ;
- différence de fond ;
- hiérarchie typographique.

### INTERDIT

- ombre systématique sur chaque carte ;
- ombre forte utilisée uniquement pour moderniser l’interface.

### ACCEPTÉ

- panneau mobile superposé à la page ;
- élément réellement placé au-dessus d’un autre plan.

---

## UI-17 — Hover

### OBJECTIF

Faire du hover un enrichissement, jamais une condition d’usage.

### OBLIGATOIRE

Un élément interactif doit être compris avant survol.

### INTERDIT

Révéler uniquement au hover :
- un libellé ;
- une action ;
- un état essentiel ;
- l’interactivité d’un élément.

### ACCEPTÉ

- variation légère de bordure ;
- variation discrète de fond.

---

## UI-18 — Animation

### OBJECTIF

Limiter le mouvement aux cas utiles.

### OBLIGATOIRE

- respecter `prefers-reduced-motion` ;
- utiliser une animation uniquement lorsqu’elle aide à comprendre un changement d’état ou une relation spatiale.

### INTERDIT

Sans nécessité fonctionnelle :
- animation d’entrée de page ;
- zoom au hover ;
- mouvement de carte ;
- translation décorative d’icône ;
- `transition-all` généralisé ;
- parallaxe.

### ACCEPTÉ

- ouverture d’un panneau latéral mobile.

---

## UI-19 — Navigation institutionnelle desktop

### OBJECTIF

Séparer clairement navigation institutionnelle, accès éditorial et outil de langue.

### OBLIGATOIRE

La navigation desktop doit distinguer visuellement :
1. À propos, Comité pédagogique, LFT Lab, Contact, dans cet ordre ;
2. Blog ;
3. le changement de langue.

Deux séparateurs visuels identiques et masqués aux technologies d'assistance
séparent Contact de Blog, puis Blog du contrôle de langue.

### INTERDIT

- afficher une entrée de don dans le header (les actions de soutien et du footer restent distinctes) ;
- mélanger le sélecteur de langue à la liste des rubriques.

---

## UI-20 — Navigation institutionnelle mobile

### OBJECTIF

Proposer une navigation simple sur écran étroit.

### OBLIGATOIRE

Le menu mobile peut utiliser un panneau latéral.

Il conserve l'ordre À propos, Comité pédagogique, LFT Lab, Contact, Blog, puis
langues, sans entrée de don. Les groupes sont séparés de façon adaptée à une
colonne, sans imposer les séparateurs verticaux desktop.

Le panneau doit :
- s’ouvrir depuis un bouton clairement identifié ;
- afficher les liens sur une seule colonne ;
- afficher les noms complets des langues ;
- offrir des zones interactives suffisamment grandes ;
- pouvoir être fermé clairement ;
- être utilisable au clavier ;
- gérer correctement le focus ;
- permettre la fermeture avec `Escape` lorsque le panneau est ouvert ;
- empêcher l’interaction accidentelle avec le contenu situé derrière ;
- respecter `prefers-reduced-motion`.

### INTERDIT

- sous-menus complexes lorsqu’une liste directe suffit ;
- navigation mobile composée uniquement de petites icônes.

---

## UI-21 — Navigation applicative

### OBJECTIF

Maintenir un fonctionnement prévisible dans l’univers Application.

### OBLIGATOIRE

- `Retour` représente un retour logique dans LFT Online ;
- `Accueil` de l’application renvoie vers la page Ressources ;
- la barre applicative reste distincte de la navbar institutionnelle ;
- les contrôles d’agrandissement de texte n’affectent pas la navbar elle-même.

### INTERDIT

- utiliser aveuglément l’historique navigateur pour le bouton Retour ;
- renvoyer le bouton Accueil applicatif vers la homepage institutionnelle.

---

## UI-22 — Formulaires

### OBJECTIF

Réduire l’incertitude lors de la saisie.

### OBLIGATOIRE

- chaque champ possède un libellé explicite ;
- seuls les champs pertinents pour le choix courant sont affichés lorsque le formulaire est conditionnel ;
- les champs obligatoires sont identifiables ;
- les messages d’erreur expliquent quoi corriger ;
- les messages de succès confirment clairement la fin de l’action.

### INTERDIT

- jargon technique ;
- message d’erreur générique lorsqu’une information plus précise est disponible ;
- accumulation de champs non nécessaires au contexte choisi.

---

## UI-23 — Contenu pédagogique

### OBJECTIF

Faire de la fiche pédagogique un espace de lecture prioritaire.

### OBLIGATOIRE

Ordre visuel recommandé :

1. titre ;
2. sélection de service si applicable ;
3. média si applicable ;
4. description ;
5. synthèse ;
6. outils complémentaires.

### INTERDIT

Autour du contenu principal :
- promotions ;
- CTA concurrents ;
- navigation secondaire excessive ;
- éléments décoratifs sans fonction.

### OBLIGATOIRE

La largeur de lecture doit rester plus étroite que celle d’une grille applicative.

---

## UI-24 — Responsive

### OBJECTIF

Adapter l’interface et non simplement la réduire.

### OBLIGATOIRE

À chaque breakpoint, vérifier :
- ordre des éléments ;
- nombre de colonnes ;
- longueur des lignes ;
- taille des zones interactives ;
- lisibilité des boutons ;
- hiérarchie visuelle.

### INTERDIT

- réduire fortement les textes pour conserver une mise en page desktop ;
- maintenir plusieurs colonnes lorsque leur largeur nuit à la lecture ;
- forcer des éléments sur une ligne au prix de la lisibilité.

### RÈGLE

Lorsque l’espace diminue :
- simplifier ;
- empiler ;
- laisser la page devenir plus haute.

---

## UI-25 — Agrandissement du texte

### OBJECTIF

Conserver l’utilisabilité lorsque l’utilisateur agrandit le contenu.

### OBLIGATOIRE

L’agrandissement ne doit pas provoquer :
- chevauchement ;
- disparition ;
- tronquage ;
- impossibilité d’utiliser un contrôle.

### OBLIGATOIRE

La mise en page doit accepter une augmentation de hauteur.

### INTERDIT

- hauteur fixe empêchant le contenu agrandi de s’afficher ;
- réduction automatique du texte pour compenser l’agrandissement.

---

## UI-26 — États

### OBJECTIF

Rendre chaque état immédiatement compréhensible.

### OBLIGATOIRE

Prévoir un traitement distinct pour :
- sélectionné ;
- actif ;
- désactivé ;
- en cours ;
- succès ;
- erreur.

### INTERDIT

- signaler un état uniquement avec une couleur ;
- utiliser exactement le même rendu pour un état actif et inactif.

---

## UI-27 — CSS et tokens

### OBJECTIF

Maintenir une base CSS simple et cohérente.

### OBLIGATOIRE

Centraliser lorsque pertinent :
- couleurs ;
- espacements ;
- rayons ;
- typographies ;
- largeurs ;
- tailles de contrôles ;
- styles de focus.

### OBLIGATOIRE

- utiliser les variables CSS existantes lorsqu’elles répondent au besoin ;
- ajouter un token si une valeur devient réellement récurrente.

### INTERDIT

- valeurs magiques répétées ;
- sélecteurs inutilement complexes ;
- `!important` sans justification ;
- duplication importante de règles identiques.

---

## UI-28 — Dépendances

### OBJECTIF

Conserver une architecture légère.

### OBLIGATOIRE

Préférer :
- Astro ;
- HTML natif ;
- CSS natif ;
- JavaScript natif.

### INTERDIT

Sans nécessité démontrée :
- nouveau framework CSS ;
- nouvelle bibliothèque UI ;
- nouvelle dépendance pour un comportement réalisable simplement en natif.

---

## UI-29 — Interdictions visuelles par défaut

Ne pas introduire sans justification fonctionnelle :

- glassmorphism ;
- parallaxe ;
- carrousel automatique ;
- animation d’apparition systématique ;
- gradient décoratif répété ;
- grande ombre systématique ;
- zoom au hover ;
- déplacement de cartes au hover ;
- texte très petit ;
- grille excessivement dense ;
- action importante uniquement représentée par une icône ;
- menu à plusieurs niveaux si une navigation directe suffit ;
- élément essentiel masqué jusqu’au hover ;
- plusieurs CTA principaux concurrents.

---

## UI-30 — Règle de décision

Avant toute modification UI, vérifier :

1. L’élément aide-t-il à comprendre ?
2. L’élément aide-t-il à agir ?
3. Réduit-il ou augmente-t-il la charge cognitive ?
4. Existe-t-il une solution plus explicite ?
5. Le comportement reste-t-il cohérent avec les composants similaires ?
6. La modification reste-t-elle utilisable au clavier et avec agrandissement du texte ?

Si un ajout ne répond positivement à aucun de ces critères, ne pas l’introduire.

---

# Contraintes techniques générales

Lors d’une passe UI/UX :

- ne pas modifier les routes ;
- ne pas modifier les slugs ;
- ne pas modifier les données métier ;
- ne pas modifier les contenus pédagogiques ;
- ne pas modifier la logique de génération statique ;
- ne pas remplacer Astro ;
- ne pas réintroduire React sans nécessité fonctionnelle ;
- ne pas supprimer les mécanismes d’accessibilité structurelle existants ;
- ne pas modifier un comportement fonctionnel uniquement pour faciliter le CSS.

---

# Validation

Une modification UI/UX ne peut pas être considérée comme validée uniquement parce que :

- le build réussit ;
- Lighthouse ne signale pas d’erreur ;
- un validateur automatique ne signale pas d’erreur.

La validation doit également inclure selon le composant :

- inspection visuelle ;
- test desktop ;
- test mobile ;
- test clavier ;
- agrandissement du texte ;
- vérification des trois langues ;
- comparaison avec les règles de ce contrat.

Le présent contrat ne constitue pas une déclaration de conformité RGAA ou WCAG.
