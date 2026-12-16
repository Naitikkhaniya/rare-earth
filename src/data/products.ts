/**
 * SAMPLE CATALOGUE for the design preview. Names, descriptions and associations
 * are placeholders, not real product information. To add a product, append an
 * entry and supply images at /public/images/<slug>.webp and <slug>--alt.webp.
 * Leave unknown fields out: the product page shows "to be confirmed" for them.
 */
import type { CategoryId } from './categories';

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  /** One-line sensory description shown on cards. */
  sensory: string;
  /** Short introduction on the product page. */
  intro: string;
  /** Sample mood words. */
  mood: string[];
  /** Product-specific accent colour. */
  accent: string;
  association?: { kind: 'Chakra' | 'Planet'; name: string; sanskrit: string };
  /* The fields below are filled in once the brand confirms them. */
  price?: string;
  aroma?: string;
  texture?: string;
  ingredients?: string[];
  usage?: string[];
  featured?: boolean;
}

const chakra = (
  slug: string, name: string, sanskrit: string, accent: string, sensory: string, mood: string[], featured = false,
): Product => ({
  slug: `${slug}-chakra-oil`,
  name: `${name} Chakra Oil`,
  category: 'chakra-oils',
  sensory,
  intro: `A sample ritual oil imagined around the ${name.toLowerCase()} chakra, made for a few deliberate minutes of stillness.`,
  mood,
  accent,
  association: { kind: 'Chakra', name: `${name} chakra`, sanskrit },
  featured,
});

const planet = (
  slug: string, name: string, sanskrit: string, accent: string, sensory: string, mood: string[], featured = false,
): Product => ({
  slug: `${slug}-body-wash`,
  name: `${name} Body Wash`,
  category: 'planetary-body-washes',
  sensory,
  intro: `A sample bathing ritual inspired by the symbolism of ${name === 'Sun' || name === 'Moon' ? `the ${name}` : name}.`,
  mood,
  accent,
  association: { kind: 'Planet', name, sanskrit },
  featured,
});

const item = (
  slug: string, name: string, category: CategoryId, accent: string, sensory: string, intro: string, mood: string[], featured = false,
): Product => ({ slug, name, category, accent, sensory, intro, mood, featured });

export const products: Product[] = [
  chakra('root', 'Root', 'Muladhara', '#9E3B2E', 'Warm and steady, like sun-held earth.', ['Grounded', 'Warm', 'Steady'], true),
  chakra('sacral', 'Sacral', 'Svadhisthana', '#C4682B', 'Soft, fluid warmth for slow evenings.', ['Fluid', 'Warm', 'Open']),
  chakra('solar-plexus', 'Solar Plexus', 'Manipura', '#B98A1E', 'A bright, golden start to the morning.', ['Bright', 'Golden', 'Awake']),
  chakra('heart', 'Heart', 'Anahata', '#65734A', 'Green, gentle and quietly floral in mood.', ['Gentle', 'Green', 'Tender']),
  chakra('throat', 'Throat', 'Vishuddha', '#4E7C93', 'Cool and clear, with room to breathe.', ['Clear', 'Cool', 'Light']),
  chakra('third-eye', 'Third Eye', 'Ajna', '#4A4D80', 'Deep and contemplative, made for dusk.', ['Deep', 'Still', 'Dusky']),
  chakra('crown', 'Crown', 'Sahasrara', '#76588C', 'Airy and serene, like an open sky.', ['Airy', 'Serene', 'Quiet']),

  planet('sun', 'Sun', 'Surya', '#B9761F', 'A radiant, warming wake-up at the basin.', ['Radiant', 'Warm', 'Lively'], true),
  planet('moon', 'Moon', 'Chandra', '#7D8796', 'Cool, hushed and made for night bathing.', ['Cool', 'Hushed', 'Soft']),
  planet('mars', 'Mars', 'Mangala', '#9C3F32', 'Spirited and warm after a long day.', ['Spirited', 'Warm', 'Bold']),
  planet('mercury', 'Mercury', 'Budha', '#5F7F5C', 'Quick, green and refreshing in character.', ['Fresh', 'Green', 'Nimble']),
  planet('jupiter', 'Jupiter', 'Brihaspati', '#94741F', 'Generous, rounded and gently rich.', ['Rich', 'Rounded', 'Calm']),
  planet('venus', 'Venus', 'Shukra', '#A8656F', 'Petal-soft and a little indulgent.', ['Soft', 'Floral mood', 'Indulgent']),
  planet('saturn', 'Saturn', 'Shani', '#3F4A63', 'Measured, earthy and deeply unhurried.', ['Earthy', 'Measured', 'Deep'], true),

  item('dawn-aarti-mist', 'Dawn Aarti Mist', 'temple-fragrances', '#C8742B', 'The hush and brightness of early prayer.',
    'A sample fragrance mist imagined around the first light of morning.', ['Luminous', 'Devotional', 'Fresh'], true),
  item('sanctum-perfume-oil', 'Sanctum Perfume Oil', 'temple-fragrances', '#8A4A2C', 'Close to the skin, warm and meditative.',
    'A sample perfume oil inspired by the calm of an inner sanctum.', ['Warm', 'Meditative', 'Intimate']),
  item('shrine-mist', 'Shrine Mist', 'temple-fragrances', '#A8656F', 'Light as an offering of fresh blooms.',
    'A sample fragrance mist with a soft, offering-like character.', ['Light', 'Gentle', 'Graceful']),
  item('evening-lamp-incense', 'Evening Lamp Incense', 'temple-fragrances', '#9C6A24', 'Smoke, lamplight and the close of day.',
    'A sample incense ritual for marking the end of the day.', ['Amber', 'Slow', 'Reflective']),
  item('monsoon-courtyard-perfume-oil', 'Monsoon Courtyard Perfume Oil', 'temple-fragrances', '#65734A', 'Rain on stone, leaves still dripping.',
    'A sample perfume oil recalling a courtyard after the first rain.', ['Green', 'Cool', 'Nostalgic']),

  item('stone-reed-diffuser', 'Ceramic Reed Diffuser', 'diffusers', '#8D7B5C', 'A constant, quiet presence in the room.',
    'A sample reed diffuser in a hand-finished style vessel.', ['Quiet', 'Constant', 'Calm']),
  item('amber-reed-diffuser', 'Amber Glass Reed Diffuser', 'diffusers', '#9A5418', 'Warmth that greets you at the door.',
    'A sample reed diffuser in an amber glass vessel.', ['Welcoming', 'Warm', 'Homely']),
  item('ceramic-mist-diffuser', 'Ceramic Mist Diffuser', 'diffusers', '#829477', 'A soft veil of scent for still rooms.',
    'A sample mist diffuser designed to sit gently in the home.', ['Soft', 'Fresh', 'Restful'], true),
  item('brass-lamp-diffuser', 'Brass Lamp Diffuser', 'diffusers', '#94741F', 'Flame-warmed fragrance for gathering hours.',
    'A sample lamp diffuser drawing on the form of a traditional diya.', ['Glowing', 'Convivial', 'Warm']),

  item('morning-reset-kit', 'Morning Reset Kit', 'detox-kits', '#65734A', 'An unhurried set for beginning again.',
    'A sample set gathering a few rituals for slow mornings.', ['Fresh', 'Orderly', 'New'], true),
  item('weekend-unwind-kit', 'Weekend Unwind Kit', 'detox-kits', '#A8656F', 'Everything for one long, quiet bath.',
    'A sample set for a restful evening at home.', ['Restful', 'Soft', 'Generous']),
  item('full-moon-ritual-kit', 'Full Moon Ritual Kit', 'detox-kits', '#7D8796', 'A monthly pause, marked with care.',
    'A sample set arranged around a monthly moment of reflection.', ['Lunar', 'Reflective', 'Still']),
  item('seasonal-renewal-kit', 'Seasonal Renewal Kit', 'detox-kits', '#8A4A2C', 'For the turn from one season to the next.',
    'A sample set for marking a change of season.', ['Earthy', 'Renewing', 'Considered']),
];

export const getProduct = (slug: string | undefined) => products.find((p) => p.slug === slug);

export const PRICE_PLACEHOLDER = 'Price to be confirmed';

export const productImage = (p: Product, alt = false) => `/images/${p.slug}${alt ? '--alt' : ''}.webp`;
