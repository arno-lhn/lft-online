# Polices auto-hébergées

Fichiers WOFF2 variables du sous-ensemble **latin**, copiés sans modification depuis
les archives Fontsource 5.3.0 (aucun paquet installé comme dépendance) :

- https://registry.npmjs.org/@fontsource-variable/inter/-/inter-5.3.0.tgz
- https://registry.npmjs.org/@fontsource-variable/playfair-display/-/playfair-display-5.3.0.tgz

Les fichiers proviennent de `package/files/` et les licences OFL-1.1 de
`package/LICENSE`, conservées ici séparément pour chaque famille.

| Fichier | Graisses disponibles | Style | Octets |
|---|---|---|---:|
| inter-latin-wght-normal.woff2 | 100–900 | normal | 48 256 |
| inter-latin-wght-italic.woff2 | 100–900 | italic | 51 832 |
| playfair-display-latin-wght-normal.woff2 | 400–900 | normal | 38 404 |
| playfair-display-latin-wght-italic.woff2 | 400–900 | italic | 38 804 |

Les usages existants couvrent notamment 400, 500, 600 et 700, avec des italiques
dans la page À propos et le LFT-Lab. Le sous-ensemble latin inclut les accents
FR/EN/IT, Œ/œ et la ponctuation courante. Les caractères hors couverture, dont les
emoji, utilisent les fallbacks explicites de `src/styles/tokens.css`.

`src/styles/fonts.css`, importé par le CSS global, déclare les quatre variantes
avec `font-display: swap`, sans `local()` ni service distant. Astro copie les
fichiers référencés vers `dist/_astro/` avec une empreinte dans leur nom.
Les familles et leurs usages existants ne sont pas redéfinis.

Poids total : **177 296 octets (173,1 Kio)**. Les deux fichiers romains représentent
86 660 octets (84,6 Kio) ; les italiques sont chargées lorsque du texte les utilise.
Pas de preload systématique : les pages ne demandent que les variantes utilisées.
Le cache HTTP et le coût réel dépendent du navigateur et de l'hébergement.

Après un build frais, `npm run check:fonts` vérifie les liens HTML → CSS → WOFF2,
les variantes, les plages de graisses, les fallbacks et les usages CSS.
Ce contrôle est également exécuté par `npm run check:dist` et `npm run check`.
Il ne remplace pas l'inspection navigateur des retours à la ligne, du chargement
effectif et des décalages de mise en page pendant le remplacement des fallbacks.
