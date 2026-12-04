# ben_sport 243

Site **scrollytelling WebGL** pour ben_sport 243 — vente de maillots de
football, Kinshasa, RDC.

Un seul voyage de caméra continu à travers six scènes 3D procédurales, piloté
par le scroll. Sur chaque scène, en bas à gauche : un surtitre, un titre en
capitale initiale, un filet et deux lignes de texte.

**Aucune vidéo, aucune image, aucun template.** Les scènes sont générées, pas
photographiées : le dépôt ne contient aucun fichier média.

## Le voyage

`Kinshasa → Tribunes → Terrain → Atelier → Maille → Collection` : du ciel
nocturne au-dessus de la ville jusque dans la trame du maillot, puis ressortie
côté vitrine.

| Chapitre | Ce qui est construit |
|---|---|
| **Kinshasa** | Banc de nuages en billboards instanciés au-dessus d'un champ de lumières urbaines — un appel de dessin, un shader, orientation face caméra calculée dans l'étage vertex |
| **Tribunes** | Bol elliptique de gradins instanciés, quatre mâts d'éclairage, rangées qui respirent |
| **Terrain** | Pelouse, bandes de tonte et tous les marquages en un seul fragment shader : les lignes restent nettes quelle que soit la proximité |
| **Atelier** | Entrée par la baie vitrée, établis et presse à chaud sous des lampes dont la décroissance laisse les angles noirs |
| **Maille** | Le tricot tel qu'il est fabriqué : grille de boucles instanciées, une sur deux retournée |
| **Collection** | Portants aux couleurs du drapeau RDC sous une lumière d'aube |

Le bloom est simulé par un halo additif sur chaque source — un quad par lampe
plutôt qu'une passe de post-traitement sur toute l'image.

## Stack

| | |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styles | CSS vanilla et modules CSS (aucun framework CSS) |
| Animations | GSAP + ScrollTrigger |
| Smooth scroll | Lenis |
| 3D | three.js via `@react-three/fiber` et `@react-three/drei` (shaders maison) |
| Typographie | Archivo + Instrument Serif, auto-hébergées (`src/fonts`) |

## Commandes

```bash
npm install
npm run dev       # serveur de développement
npm run build     # build de production (tsc + vite)
npm run preview   # sert le build
npm run lint      # oxlint
```

## Structure

```
src/
  config/       journey.ts   le voyage : scènes, rail de caméra, copie
                brand.ts     le nom, la ville, le titre d'onglet
  components/   Overlay · Loader · NoWebGL
  hooks/        useJourney   scroll → progression amortie, clavier
  three/        CameraRig    la caméra unique et ses deux courbes
                shared.ts    géométries et matériaux mutualisés
                gsap.ts      enregistrement des plugins
                hasWebGL.ts  détection du contexte
                scenes/      Ciel · Tribunes · Terrain · Atelier · Maille · Collection
  styles/       global.css + modules CSS de l'overlay et du loader
  fonts/        woff2 auto-hébergés (sous src/, pas public/ : voir ci-dessous)
public/
  favicon.svg
```

Les polices vivent sous `src/` pour que les `url()` de `@font-face` soient
relatives : Vite les résout au build, les hashe et écrit une URL qui porte la
base de déploiement. Un `/fonts/…` absolu traverserait le build intact et
renverrait 404 ailleurs qu'à la racine d'un domaine. `base: './'` dans
`vite.config.ts` relève de la même logique : le build tourne à la racine comme
sous un sous-chemin (GitHub Pages projet).

## Réutiliser ce site comme modèle

Deux fichiers portent tout ce qu'un auteur édite. Rien d'autre dans `src/` ne
nomme le projet.

**`src/config/brand.ts`** — le nom, la ville, le titre d'onglet.

**`src/config/journey.ts`** — le voyage lui-même. Chaque entrée de `SCENES`
décrit un chapitre :

```ts
{
  id: 'atelier',              // ancre URL
  label: 'Atelier',           // titre de l'overlay, capitale initiale seulement
  lines: ['…', '…'],          // les deux lignes sous le filet
  fov: 44,                    // focale : large en extérieur, longue en macro
  weight: 1,                  // longueur de scroll relative
  cameraKeyframes: [ … ],     // position + lookAt, en reprenant la dernière
                              // keyframe de la scène précédente
  component: Atelier,         // le composant R3F de la scène
}
```

Ajouter, retirer ou réordonner un chapitre = éditer ce seul tableau. Les plages
de progression, le rail de caméra, l'overlay, le compteur et la longueur totale
de la page en sont tous dérivés.

Les scènes réécrivent leur keyframe de jonction, ce qui rend la continuité
lisible dans la config ; `resolve()` supprime le doublon, car une courbe
Catmull-Rom passant deux fois par le même point a des segments de longueur
nulle qui bloquent la caméra et peuvent produire des `NaN` en paramétrisation
centripète.

Pour un tout autre univers, remplacez les composants de `src/three/scenes/`.
Le contrat d'une scène tient en trois valeurs reçues en props : `local` (0 → 1
dans son propre chapitre), `progress` (position globale) et `presence` (1 au
centre du chapitre, 0 au-delà de la marge — c'est elle qui doit multiplier
l'intensité des lumières pour que l'éclairage se fonde au passage).

## Caméra et scroll

Une seule `PerspectiveCamera` suit **deux** courbes Catmull-Rom — position et
`lookAt` — afin de panoramiquer indépendamment de la translation. Le scroll
alimente une progression normalisée amortie par lerp exponentiel indépendant du
framerate : même inertie à 60 Hz et à 144 Hz. La progression passe par la
tranche de rail propre à chaque scène, donc `weight` achète à la fois de la
course au scroll et de la courbe.

## Performance et accessibilité

- Le plafond de pixel ratio descend sous charge et remonte quand il y a de la
  marge (`PerformanceMonitor` + `AdaptiveDpr`) : on cède de la résolution avant
  de céder des images.
- Une scène n'est montée que tant que la caméra est dans ses parages ; elle se
  décharge une fois dépassée, jamais avant.
- Chaque scène met sa lumière à l'échelle de sa `presence`, ce qui fond
  l'éclairage au passage au lieu de le commuter.
- Absence de WebGL : repli sur les six chapitres en texte lisible dans le DOM.
- `prefers-reduced-motion` désactive le smooth scroll et la 3D, et replie sur
  le même texte.
- Pagination clavier : `PageUp`/`PageDown` et les flèches pilotent la même
  progression que le scroll.
- Toute la chorégraphie de l'overlay est pilotée par un seul ScrollTrigger qui
  écrit une position continue : un seul auteur par propriété, donc un rendu
  identique que l'on descende doucement ou que l'on saute d'un bout à l'autre
  de la page.
