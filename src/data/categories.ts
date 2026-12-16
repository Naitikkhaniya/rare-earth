export type CategoryId = 'chakra-oils' | 'planetary-body-washes' | 'temple-fragrances' | 'diffusers' | 'detox-kits';

export interface Category {
  id: CategoryId;
  name: string;
  line: string;
  image: string;
  alt: string;
}

export const categories: Category[] = [
  {
    id: 'chakra-oils',
    name: 'Chakra & Wellness Oils',
    line: 'Seven centres, each with a quiet ritual of its own.',
    image: '/images/collection-chakra.webp',
    alt: 'Seven amber dropper bottles arranged on tiered stone, demo imagery',
  },
  {
    id: 'planetary-body-washes',
    name: 'Planetary Body Washes',
    line: 'Bathing rituals drawn from the Sun, the Moon and the planets.',
    image: '/images/collection-planetary.webp',
    alt: 'Three amber pump bottles before a gold disc, demo imagery',
  },
  {
    id: 'temple-fragrances',
    name: 'Temple Fragrances',
    line: 'Scent that recalls lamplight and still courtyards.',
    image: '/images/collection-temple.webp',
    alt: 'Glass fragrance flacons beside a lit brass lamp, demo imagery',
  },
  {
    id: 'diffusers',
    name: 'Diffusers',
    line: 'Let a room keep the memory of a ritual.',
    image: '/images/collection-diffusers.webp',
    alt: 'A reed diffuser and a ceramic mist diffuser in soft sunlight, demo imagery',
  },
  {
    id: 'detox-kits',
    name: 'Detox Kits',
    line: 'Considered sets for an unhurried reset at home.',
    image: '/images/collection-detox.webp',
    alt: 'A gift set with bottles, soap, brush and bath salts laid on linen, demo imagery',
  },
];

export const getCategory = (id: string | null | undefined) => categories.find((c) => c.id === id);
