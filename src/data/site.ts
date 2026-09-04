export type Chapter = {
  id: string
  index: string
  eyebrow: string
  title: string
  body: string
  image: string
  /** Focal point kept in frame as the camera pushes in. */
  focus: string
  tint: string
}

/**
 * The journey, chapter by chapter. Each one fills the viewport and hands over
 * to the next through a camera move rather than a page break.
 */
export const CHAPTERS: Chapter[] = [
  {
    id: 'ouverture',
    index: '01',
    eyebrow: 'Kinshasa · Depuis 2022',
    title: 'Maillots',
    body: "Une sélection étroite de kits authentiques, pour celles et ceux qui savent exactement lequel ils cherchent.",
    image: '/media/jersey-uruguay.jpg',
    focus: '50% 42%',
    tint: '#0b1a3a',
  },
  {
    id: 'uruguay',
    index: '02',
    eyebrow: 'Édition spéciale · Player issue',
    title: 'Uruguay',
    body: "Trame noire, éclats bleus, col céleste. Une série courte que peu de boutiques reçoivent.",
    image: '/media/jersey-uruguay.jpg',
    focus: '52% 30%',
    tint: '#12224a',
  },
  {
    id: 'manchester',
    index: '03',
    eyebrow: 'Premier League · Domicile',
    title: 'Manchester',
    body: "Le sky blue historique en dégradé, coupe authentique. Du S au XXL, flocage posé en atelier.",
    image: '/media/jersey-city.jpg',
    focus: '50% 45%',
    tint: '#16384f',
  },
  {
    id: 'paris',
    index: '04',
    eyebrow: 'Ligue 1 · Extérieur',
    title: 'Paris',
    body: "Bleu nuit profond, ligne turquoise, graphisme Tour Eiffel. L’un des kits les plus recherchés de la saison.",
    image: '/media/jersey-paris.jpg',
    focus: '48% 38%',
    tint: '#0a2230',
  },
  {
    id: 'matiere',
    index: '05',
    eyebrow: 'Atelier · La maille',
    title: 'Matière',
    body: "Mailles techniques, thermocollage, cols tricotés, patchs officiels. Approchez la souris du tissu.",
    image: '/media/jersey-uruguay.jpg',
    focus: '50% 50%',
    tint: '#101c3c',
  },
]

export type Service = {
  index: string
  title: string
  detail: string
}

export const SERVICES: Service[] = [
  { index: '01', title: 'Maillots authentiques', detail: 'Version joueur et supporter, vérifiées pièce par pièce.' },
  { index: '02', title: 'Flocage sur mesure', detail: 'Nom, numéro, patchs officiels de compétition. Posés en atelier.' },
  { index: '03', title: 'Éditions limitées', detail: 'Kits rares, rétro et séries courtes réservées aux membres.' },
  { index: '04', title: 'Livraison 243', detail: 'Kinshasa en 24 h, RDC en 72 h, international sur demande.' },
]

export const NAV_LINKS = [
  { label: 'Collections', href: '#uruguay' },
  { label: 'Atelier', href: '#matiere' },
  { label: 'Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
]

export const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com/ben_sport243' },
  { label: 'TikTok', href: 'https://tiktok.com/@ben_sport243' },
  { label: 'WhatsApp', href: 'https://wa.me/243000000000' },
  { label: 'Facebook', href: 'https://facebook.com/bensport243' },
]
