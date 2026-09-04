# ben_sport 243

Landing page immersive pour **ben_sport 243** — vente de maillots de football,
Kinshasa, RDC. Expérience cinématique : noir profond, typographie XXL, scroll
horizontal, tissu 3D interactif et animations au scroll.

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
  components/   Nav · Cursor · Preloader · Marquee · RevealText
                Magnetic · Wordmark
                three/FabricScene.tsx  (canvas + shader du tissu)
  hooks/        useSmoothScroll · useMediaQuery
  sections/     Hero · Intro · Collections · Atelier3D · Fullscreen
                Services · Footer
  data/site.ts  contenu éditable (collections, services, réseaux, nav)
public/
  media/        vidéo + photos des maillots
  fonts/        woff2 auto-hébergés
```

## Modifier le contenu

Tout le texte éditorial des collections, des services, du menu et des réseaux
vit dans `src/data/site.ts`. Les visuels sont dans `public/media/` — remplacer
un fichier en gardant le même nom suffit à mettre la page à jour.

## Performance et accessibilité

- Le bundle Three.js est chargé en `lazy` et monté seulement quand la section
  entre dans le viewport (IntersectionObserver) — il n'est jamais téléchargé
  sur mobile.
- Perte de contexte WebGL : la section bascule automatiquement sur une image
  fixe plutôt que d'afficher un canvas vide.
- `prefers-reduced-motion` désactive le smooth scroll, le curseur personnalisé,
  le scroll horizontal, la 3D et tous les reveals.
- Images en `loading="lazy"`, vidéos mises en pause hors écran, posters en
  repli si la vidéo ne se décode pas.
- Le scroll horizontal des collections devient une pile verticale sous 1024 px.
