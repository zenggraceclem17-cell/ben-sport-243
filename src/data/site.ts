export type Collection = {
  index: string
  title: string
  club: string
  category: string
  description: string
  image: string
  season: string
  accent: string
}

export const COLLECTIONS: Collection[] = [
  {
    index: '01',
    title: 'Uruguay',
    club: 'AUF · Player Issue',
    category: 'Édition spéciale',
    description:
      "Trame noire, éclats bleus et col céleste. Une pièce de collection produite en série courte pour les sélections d’Amérique du Sud.",
    image: '/media/jersey-uruguay.jpg',
    season: '2025 / 26',
    accent: '#2b5cff',
  },
  {
    index: '02',
    title: 'Manchester',
    club: 'Manchester City · Home',
    category: 'Premier League',
    description:
      'Le sky blue historique en dégradé, coupe authentique et finitions premium. Disponible du S au XXL, flocage sur demande.',
    image: '/media/jersey-city.jpg',
    season: '2025 / 26',
    accent: '#9ccdea',
  },
  {
    index: '03',
    title: 'Paris FC',
    club: 'Paris FC · Away',
    category: 'Ligue 1',
    description:
      "Bleu nuit profond, ligne turquoise et graphisme Tour Eiffel. L’un des kits les plus recherchés de la saison.",
    image: '/media/jersey-paris.jpg',
    season: '2025 / 26',
    accent: '#2fd0e8',
  },
]

export type Service = {
  index: string
  title: string
  detail: string
  image: string
}

export const SERVICES: Service[] = [
  {
    index: '01',
    title: 'Maillots authentiques',
    detail: 'Version joueur et supporter, sourcées et vérifiées pièce par pièce.',
    image: '/media/jersey-uruguay.jpg',
  },
  {
    index: '02',
    title: 'Flocage sur mesure',
    detail: 'Nom, numéro, patchs officiels de compétition. Posés en atelier.',
    image: '/media/jersey-city.jpg',
  },
  {
    index: '03',
    title: 'Éditions limitées',
    detail: 'Kits rares, rétro et séries courtes réservées aux membres.',
    image: '/media/jersey-paris.jpg',
  },
  {
    index: '04',
    title: 'Livraison 243',
    detail: 'Kinshasa en 24 h, RDC en 72 h, expédition internationale sur demande.',
    image: '/media/jersey-city.jpg',
  },
]

export const NAV_LINKS = [
  { label: 'Collections', href: '#collections' },
  { label: 'Atelier', href: '#atelier' },
  { label: 'Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
]

export const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com/ben_sport243' },
  { label: 'TikTok', href: 'https://tiktok.com/@ben_sport243' },
  { label: 'WhatsApp', href: 'https://wa.me/243000000000' },
  { label: 'Facebook', href: 'https://facebook.com/bensport243' },
]
