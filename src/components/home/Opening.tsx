import { Link } from 'react-router-dom';
import { useScrollDrift } from '../../lib/motion';
import { Arrow, Orbits } from '../Art';
import { Draw, Lines } from '../Motion';

/** Section 01: a full-bleed still life with the headline set into its quiet half. */
export default function Opening() {
  const photo = useScrollDrift<HTMLDivElement>(70);

  return (
    <section className="relative flex flex-col overflow-hidden wide:min-h-[max(40rem,100svh)] wide:justify-end">
      <div className="relative h-[58svh] min-h-[22rem] wide:absolute wide:inset-0 wide:h-auto">
        <div ref={photo} className="absolute inset-0">
          <picture>
            <source media="(min-width: 768px) and (min-aspect-ratio: 1/1)" srcSet="/images/hero-wide.webp" />
            <img
              src="/images/hero.webp"
              alt="An amber glass oil bottle on stacked travertine in warm sunlight, with stones and dried grasses, demo imagery"
              width={1300}
              height={1580}
              fetchPriority="high"
              className="settle h-full w-full object-cover object-[50%_60%] wide:object-[72%_70%]"
            />
          </picture>
        </div>
        {/* Keeps the type legible wherever the photograph falls behind it. */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-ivory to-transparent wide:inset-y-0 wide:right-auto wide:h-auto wide:w-[62%] wide:bg-linear-to-r wide:from-ivory/85 wide:via-ivory/55" />
      </div>

      <Draw className="pointer-events-none absolute top-[13%] right-[6%] hidden w-[min(22vw,20rem)] text-gold wide:block">
        <Orbits className="w-full" />
      </Draw>

      <p className="opening-fade absolute top-32 left-[clamp(2rem,6vw,7rem)] hidden text-[0.625rem] font-bold tracking-[0.34em] text-mahogany uppercase wide:block">
        Rare Earth Elements <span className="mx-2 text-gold">✦</span> The Ritual Atlas
      </p>

      <p className="opening-fade absolute top-1/2 right-5 hidden -translate-y-1/2 text-[0.625rem] font-bold tracking-[0.4em] whitespace-nowrap uppercase [writing-mode:vertical-rl] lg:block">
        An Earth-Inspired Collection
      </p>

      <div className="relative -mt-12 px-5 pb-16 wide:mt-0 wide:px-[clamp(2rem,6vw,7rem)] wide:pt-44 wide:pb-[max(3.5rem,7svh)]">
        {/* On stacked screens the label sits with the headline, clear of the photograph. */}
        <p className="eyebrow opening-fade mb-5 wide:hidden">The Ritual Atlas</p>
        <Lines as="h1" className="opening-title" lines={['Rooted in', 'Vedic Wisdom.', <em key="earth">Born of the Earth.</em>]} delay={150} />
        {/* Timed on load, not on scroll: on phones these start near the bottom edge of the screen. */}
        <div className="mt-7 wide:mt-9 wide:ml-1">
          <p className="lede opening-rise max-w-md [animation-delay:620ms]">
            An exploration of botanicals, ancient wisdom and the art of everyday rituals.
          </p>
          <div className="opening-rise mt-7 flex flex-col items-start gap-x-9 gap-y-4 [animation-delay:760ms] sm:flex-row sm:items-center">
            <Link to="/shop" className="btn btn-primary w-full sm:w-auto">
              Explore the Rituals <Arrow />
            </Link>
            <Link to="/about" className="link-arrow">
              Our Philosophy <Arrow />
            </Link>
          </div>
        </div>
      </div>

      <a href="#statement" className="opening-fade absolute right-8 bottom-6 hidden flex-col items-center gap-3 text-[0.5625rem] font-bold tracking-[0.3em] uppercase wide:flex lg:right-14">
        Scroll
        <span className="scroll-cue" aria-hidden="true" />
      </a>
      <span className="tag absolute right-3 bottom-3 wide:right-auto wide:bottom-3 wide:left-1/2 wide:-translate-x-1/2">Demo imagery</span>
    </section>
  );
}
