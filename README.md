# ben_sport 243

Landing page immersive pour **ben_sport 243** — vente de maillots de football,
Kinshasa, RDC.

Le site est un **voyage cinématique piloté au scroll** : une scène plein écran
par chapitre, qui passe la main à la suivante par un mouvement de caméra plutôt
que par une coupure de page. Sur chaque scène, en bas à gauche : un surtitre, un
titre en capitale initiale, un filet et deux lignes de texte.

## Stack

| | |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styles | Tailwind CSS v4 (tokens dans `src/index.css`) |
| Animations | GSAP + ScrollTrigger |
| Smooth scroll | Lenis |
| 3D | Three.js + React Three Fiber (shader maison) |
| Typographie | Archivo + Instrument Serif, auto-hébergées (`public/fonts`) |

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
  animations/   gsap.ts (plugins, splitLines) · reveal.ts (helpers de reveal)
  config/       journey.ts   source de vérité unique (scènes, rail, copie)
  components/   Overlay · Loader · NoWebGL
  hooks/        useJourney   scroll → progression amortie, clavier
  three/        CameraRig    la caméra unique et ses deux courbes
                shared.ts    géométries et matériaux mutualisés
                scenes/      Ciel · Tribunes · Terrain · Atelier · Maille · Collection
  sections/     Journey.tsx  (la scène cinématique et ses chapitres)
                Services · Footer
  data/site.ts  contenu éditable (chapitres, services, réseaux, nav)
public/
  media/        vidéo + photos des maillots
  fonts/        woff2 auto-hébergés
```

## Réutiliser ce site comme modèle

Deux fichiers suffisent pour repointer le site sur une autre marque ou un autre
univers. Rien d'autre dans `src/` ne nomme le projet.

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

Pour un tout autre univers, remplacez les composants de `src/three/scenes/`.
Le contrat d'une scène tient en trois valeurs reçues en props : `local` (0 → 1
dans son propre chapitre), `progress` (position globale) et `presence` (1 au
centre du chapitre, 0 au-delà de la marge — c'est elle qui doit multiplier
l'intensité des lumières pour que l'éclairage se fonde au passage).

## Modifier le contenu

Les chapitres (surtitre, titre, texte, image, cadrage, teinte), les services,
le menu et les réseaux vivent dans `src/data/site.ts`. Les visuels sont dans
`public/media/` — remplacer un fichier en gardant le même nom suffit.

Ajouter un chapitre = ajouter une entrée à `CHAPTERS` : la longueur de scroll,
le compteur et la chorégraphie s'ajustent tout seuls.

## Performance et accessibilité

- Le plafond de pixel ratio descend sous charge et remonte quand il y a de la
  marge (`PerformanceMonitor` + `AdaptiveDpr`) : on cède de la résolution
  avant de céder des images.
- Une scène n'est montée que tant que la caméra est dans ses parages ; elle se
  décharge une fois dépassée, jamais avant.
- Absence de WebGL : repli sur les six chapitres en texte lisible dans le DOM.
- `prefers-reduced-motion` désactive le smooth scroll, le curseur personnalisé,
  le scroll horizontal, la 3D et tous les reveals.
- Images en `loading="lazy"`, vidéos mises en pause hors écran, posters en
  repli si la vidéo ne se décode pas.
- Chaque scène garde son image de fond sous la couche WebGL : un canvas lent à
  peindre ou dont le contexte est perdu ne laisse jamais voir le chapitre
  précédent.
- Toute la chorégraphie est pilotée par un seul ScrollTrigger qui écrit une
  position continue : un seul auteur par propriété, donc un rendu identique que
  l'on descende doucement ou que l'on saute d'un bout à l'autre de la page.
