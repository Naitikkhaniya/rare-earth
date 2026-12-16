import { useScrollDrift } from '../../lib/motion';
import { Orbits } from '../Art';
import { ArrowLink } from '../Basics';
import { MoonPlate, SaturnPlate, SunPlate } from '../Celestial';
import { Draw, Lines, Reveal, Rule } from '../Motion';

const notes = [
  {
    name: 'Sun',
    sanskrit: 'Surya',
    keywords: 'Warmth · Morning · Vitality of colour',
    text: 'Our starting point for golden tones and rituals that open the day.',
    slug: 'sun-body-wash',
    Plate: SunPlate,
  },
  {
    name: 'Moon',
    sanskrit: 'Chandra',
    keywords: 'Coolness · Evening · Reflection',
    text: 'The mood behind pale hues and the unhurried rituals of night.',
    slug: 'moon-body-wash',
    Plate: MoonPlate,
  },
  {
    name: 'Saturn',
    sanskrit: 'Shani',
    keywords: 'Patience · Structure · Depth',
    text: 'An invitation to slow down, told through deep and earthy notes.',
    slug: 'saturn-body-wash',
    Plate: SaturnPlate,
  },
];

/** Section 05: a page from an astronomical notebook. */
export default function CosmicNote() {
  const orbit = useScrollDrift<HTMLDivElement>(24, 'turn');

  return (
    <section className="relative overflow-hidden py-[clamp(6rem,13vw,11rem)]" aria-labelledby="cosmos-heading">
      <div className="pointer-events-none absolute -top-48 -right-48 w-[36rem]">
        <div ref={orbit}>
          <Orbits className="w-full text-gold/30" />
        </div>
      </div>

      <div className="shell relative">
        <p className="eyebrow mb-8">The Cosmic Note</p>
        <Lines id="cosmos-heading" className="display-xl" lines={['Guided by Nature.', <em key="c">Inspired by the Cosmos.</em>]} />

        <ul className="mt-16 grid gap-16 md:mt-24 md:grid-cols-3 md:gap-10 lg:gap-16">
          {notes.map(({ name, sanskrit, keywords, text, slug, Plate }, i) => (
            <li key={name} className={i === 1 ? 'md:mt-20' : i === 2 ? 'md:mt-40' : ''}>
              <Draw className="mx-auto max-w-64 text-gold md:max-w-none">
                <Plate className="w-full" />
              </Draw>
              <Reveal delay={200}>
                <Rule className="mt-8 mb-6" />
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-4xl">{name}</span>
                  <span className="font-display text-xl text-moss italic">{sanskrit}</span>
                </p>
                <p className="mt-2 text-[0.625rem] font-bold tracking-[0.2em] text-moss uppercase">{keywords}</p>
                <p className="mt-4 text-sm text-ink">{text}</p>
                <ArrowLink to={`/products/${slug}`} className="mt-5">The {name} ritual</ArrowLink>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal>
          <p className="mt-16 max-w-md text-xs text-ink">
            Planetary symbolism is a source of creative and ritual inspiration for the brand. It is not a claim about the effect
            of any product.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
