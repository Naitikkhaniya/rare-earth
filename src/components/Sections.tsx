import { Link } from 'react-router-dom';
import { founder } from '../data/founder';
import { Arrow, IconNature, IconRitual, IconTradition, Lotus, Saturn } from './Art';
import { Lines, Reveal } from './Motion';

const values = [
  { title: 'Rooted in Tradition', text: 'Guided by the language of Vedic thought and the rituals it has kept alive.', Icon: IconTradition },
  { title: 'Inspired by Nature', text: 'Botanicals, earth and light set the mood for everything we imagine.', Icon: IconNature },
  { title: 'Crafted Around Rituals', text: 'Each collection is shaped around a moment you can return to.', Icon: IconRitual },
  { title: 'Guided by the Cosmos', text: 'Sun, Moon and Saturn lend their symbolism to the world of the brand.', Icon: Saturn },
];

export function Values() {
  return (
    <ul className="grid gap-px border border-gold/45 bg-gold/45 sm:grid-cols-2 lg:grid-cols-4">
      {values.map(({ title, text, Icon }, i) => (
        <li key={title} className="bg-ivory px-7 py-11 text-center">
          <Reveal delay={i * 90}>
            <Icon className="mx-auto h-12 w-12 text-olive" />
            <h3 className="mt-6 text-[1.6rem]">{title}</h3>
            <p className="mx-auto mt-3 max-w-60 text-sm text-ink">{text}</p>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

export function FounderPortrait({ className = '' }: { className?: string }) {
  return (
    <figure className={`relative ${className}`}>
      <div className="arch overflow-hidden border border-gold/60 p-2.5">
        <img
          src={founder.portrait}
          alt={founder.portraitIsPlaceholder ? 'Placeholder for the founder’s portrait: an empty sunlit archway' : `Portrait of ${founder.name}`}
          width={1200}
          height={1500}
          loading="lazy"
          className="arch aspect-4/5 w-full object-cover"
        />
      </div>
      {founder.portraitIsPlaceholder && (
        <figcaption className="absolute inset-x-8 top-[30%] mx-auto max-w-64 border border-gold bg-parchment/95 px-6 py-6 text-center">
          <Lotus className="mx-auto w-20 text-gold" />
          <span className="mt-3 block font-display text-2xl">Founder portrait</span>
          <span className="mt-1 block text-[0.625rem] font-bold tracking-[0.22em] text-moss uppercase">To be supplied</span>
        </figcaption>
      )}
    </figure>
  );
}

export function ConsultationCta() {
  return (
    <section className="relative overflow-hidden bg-sage/30">
      <Lotus className="pointer-events-none absolute -bottom-6 -left-24 w-[30rem] text-olive/35" />
      <Lotus className="pointer-events-none absolute -top-8 -right-28 w-[30rem] rotate-180 text-olive/35" />
      <Reveal className="section shell relative text-center">
        <p className="eyebrow mb-6">Guided Discovery</p>
        <Lines className="display-lg" lines={['Not Sure Where to Start?']} />
        <p className="lede mx-auto mt-5 max-w-xl">
          Every ritual is personal. Let us help you discover the collection that feels right for you.
        </p>
        <p className="mx-auto mt-4 max-w-xl text-sm text-ink">
          Connect directly with the founder for guidance on chakra oils, planetary blends, skincare preferences and personal
          rituals.
        </p>
        <Link to="/consultation" className="btn btn-primary mt-9">
          Find Your Ritual <Arrow />
        </Link>
      </Reveal>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="on-dark relative flex flex-col bg-[#35170f] text-ivory lg:block">
      <div className="relative z-10 lg:absolute lg:inset-0 lg:flex lg:items-center">
        <Reveal className="shell pt-20 pb-6 text-center lg:py-0 lg:text-left">
          <div className="mx-auto max-w-md lg:mx-0">
            <Lines className="display-lg" lines={['Begin With a Moment', <em key="y" className="text-blush!">for Yourself.</em>]} />
            <p className="mt-5 text-ivory/85">Explore a world of botanicals, fragrances and thoughtfully imagined rituals.</p>
            <Link to="/shop" className="btn btn-light mt-9">
              Discover the Collection <Arrow />
            </Link>
          </div>
        </Reveal>
      </div>
      <img
        src="/images/closing.webp"
        alt="Amber bottles, a lotus and a lit brass lamp against deep mahogany, demo imagery"
        width={1890}
        height={900}
        loading="lazy"
        className="h-80 w-full bg-[#35170f]! object-cover object-[72%_50%] md:h-112 lg:h-auto lg:min-h-136 lg:object-right"
      />
    </section>
  );
}
